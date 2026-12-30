import type { APIRoute } from 'astro';
import {
  dbGetAlbumById,
  dbGetAlbums,
  dbGetContactMessages,
  dbGetPhysicalPhotoById,
  dbGetPhysicalPhotos,
  dbGetPhysicalStoreConfig,
  dbGetSiteContent,
  dbSaveSiteContent,
  ensureD1Ready,
  type WorkerEnv,
} from '../../lib/server/d1';
import { hashPassword, hmacSha256Hex, signJwt, verifyJwt, verifyPassword } from '../../lib/server/crypto';
import { deleteImageFromCloudinary, uploadImageToCloudinary } from '../../lib/server/storage';

// In-isolate per-IP token bucket rate limiter (protects login & contact on Cloudflare Edge)
const rateBuckets = new Map<string, { tokens: number; ts: number }>();

function checkRateLimit(key: string, rpm: number, burst: number): boolean {
  const now = Date.now();
  const ratePerMs = rpm / 60_000;
  const b = rateBuckets.get(key);
  if (!b) {
    rateBuckets.set(key, { tokens: burst - 1, ts: now });
    return true;
  }
  const tokens = Math.min(burst, b.tokens + (now - b.ts) * ratePerMs);
  if (tokens < 1) {
    rateBuckets.set(key, { tokens, ts: now });
    return false;
  }
  rateBuckets.set(key, { tokens: tokens - 1, ts: now });
  return true;
}

function json(data: unknown, status = 200, extraHeaders?: Record<string, string>): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
      ...(extraHeaders || {}),
    },
  });
}

function errJson(status: number, error: string, message: string): Response {
  return json({ timestamp: new Date().toISOString(), status, error, message }, status);
}

function slugify(input: string): string {
  return (
    input
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 56) || 'album'
  );
}

function getJwtSecret(env: WorkerEnv): string {
  return env.APP_JWT_SECRET?.trim() || 'julieta-cf-edge-default-jwt-secret-change-via-secret';
}

async function requireAdmin(request: Request, env: WorkerEnv): Promise<{ email: string; role: string } | Response> {
  const auth = request.headers.get('Authorization') || '';
  if (!auth.startsWith('Bearer ')) {
    return json({ error: 'No autorizado', message: 'Token JWT ausente o inválido' }, 401);
  }
  const claims = await verifyJwt(auth.slice(7).trim(), getJwtSecret(env));
  if (!claims) {
    return json({ error: 'No autorizado', message: 'Token JWT ausente o inválido' }, 401);
  }
  if (claims.role !== 'ROLE_ADMIN') {
    return json({ error: 'Acceso denegado', message: 'Se requiere rol de administrador' }, 403);
  }
  return { email: claims.sub, role: claims.role };
}

async function purgeHomeAndAlbumCache(origin: string, albumId?: string): Promise<void> {
  const edgeCache = typeof caches !== 'undefined' ? (caches as any).default : null;
  if (!edgeCache) return;
  const urls = [`${origin}/`];
  if (albumId) urls.push(`${origin}/album/${encodeURIComponent(albumId)}`);
  await Promise.all(urls.map(u => edgeCache.delete(new Request(u, { method: 'GET' })).catch(() => {})));
}

function escapeHtml(s: string): string {
  return s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export const ALL: APIRoute = async ({ request, url, params, locals }) => {
  const env = ((locals as any)?.runtime?.env || {}) as WorkerEnv;
  const db = env.DB;
  const rawPath = (params.path || '').replace(/^\/+|\/+$/g, '');
  const method = request.method.toUpperCase();
  const clientIp = request.headers.get('CF-Connecting-IP') || 'unknown';

  // Basic CSRF Origin guard on mutations (excluding payment webhooks)
  const isMutation = ['POST', 'PUT', 'PATCH', 'DELETE'].includes(method);
  if (isMutation && !rawPath.startsWith('mercadopago/webhook')) {
    const origin = request.headers.get('Origin');
    if (origin) {
      try {
        if (new URL(origin).host !== url.host) {
          return errJson(403, 'Origen no autorizado', 'Solicitud bloqueada por política CSRF.');
        }
      } catch {
        return errJson(403, 'Origen inválido', 'Solicitud bloqueada.');
      }
    }
  }

  // Health & Ping (always available, zero DB hit)
  if (rawPath === 'health' && method === 'GET') {
    return new Response('OK', { status: 200, headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
  }
  if (rawPath === 'ping' && (method === 'GET' || method === 'HEAD')) {
    return json({ status: 'UP', message: 'pong', runtime: 'cloudflare-workers-d1' });
  }

  if (!db) {
    return errJson(503, 'Base de datos no disponible', 'El binding D1 (DB) no está configurado.');
  }

  try {
    await ensureD1Ready(db, env);

    // ================= AUTH =================
    if (rawPath === 'auth/login' && method === 'POST') {
      if (!checkRateLimit(`login:${clientIp}`, 5, 5)) {
        return errJson(429, 'Demasiadas Solicitudes', 'Demasiados intentos de ingreso. Esperá un minuto.');
      }
      const body = (await request.json().catch(() => null)) as { email?: string; password?: string } | null;
      const email = (body?.email || '').trim().toLowerCase();
      const password = body?.password || '';
      const adminEmail = (env.ADMIN_EMAIL || 'julietamarateo4@gmail.com').trim().toLowerCase();

      const row = await db
        .prepare('SELECT id, email, password_hash, role FROM users WHERE LOWER(email) = ? LIMIT 1')
        .bind(email)
        .first<{ id: number; email: string; password_hash: string; role: string }>();

      // Constant-time password check (and support optional ADMIN_PASSWORD secret override)
      let ok = false;
      if (row && email === adminEmail) {
        ok = await verifyPassword(password, row.password_hash);
        if (!ok && env.ADMIN_PASSWORD && password === env.ADMIN_PASSWORD) {
          const newHash = await hashPassword(env.ADMIN_PASSWORD);
          await db.prepare('UPDATE users SET password_hash = ? WHERE id = ?').bind(newHash, row.id).run();
          ok = true;
        }
      } else {
        // Burn PBKDF2 time to avoid email enumeration
        await verifyPassword(password || 'dummy', 'pbkdf2_sha256$100000$00112233445566778899aabbccddeeff$00112233445566778899aabbccddeeff00112233445566778899aabbccddeeff');
      }

      if (!ok || !row) {
        return errJson(401, 'Credenciales Inválidas', 'El email o la contraseña son incorrectos.');
      }

      const token = await signJwt(row.email, row.role, getJwtSecret(env), 86400);
      return json({ token, type: 'Bearer', email: row.email, role: row.role });
    }

    if (rawPath === 'auth/me' && method === 'GET') {
      const auth = await requireAdmin(request, env);
      if (auth instanceof Response) return auth;
      return json({ id: 1, email: auth.email, role: auth.role });
    }

    // ================= SITE CONTENT =================
    if (rawPath === 'site-content' && method === 'GET') {
      return json(await dbGetSiteContent(db), 200, { 'Cache-Control': 'public, max-age=30' });
    }
    if (rawPath === 'site-content' && method === 'PUT') {
      const auth = await requireAdmin(request, env);
      if (auth instanceof Response) return auth;
      const body = (await request.json()) as Record<string, any>;
      const saved = await dbSaveSiteContent(db, body);
      await purgeHomeAndAlbumCache(url.origin);
      return json(saved);
    }
    if (rawPath === 'site-content/upload' && method === 'POST') {
      const auth = await requireAdmin(request, env);
      if (auth instanceof Response) return auth;
      const fd = await request.formData();
      const file = fd.get('file');
      const field = String(fd.get('field') || '').trim();
      if (!(file instanceof File)) return errJson(400, 'Parámetro Inválido', "El archivo 'file' es obligatorio");
      const uploadedUrl = await uploadImageToCloudinary(file, 'site', env);
      if (field) {
        const keyMap: Record<string, string> = {
          hero: 'heroBgUrl', herobg: 'heroBgUrl', herobgurl: 'heroBgUrl',
          vignettes1: 'vignettesImage1', vignettesimage1: 'vignettesImage1',
          vignettes2: 'vignettesImage2', vignettesimage2: 'vignettesImage2',
          storybg: 'storyBgUrl', storybgurl: 'storyBgUrl',
          portrait: 'storyPortraitUrl', storyportrait: 'storyPortraitUrl', storyportraiturl: 'storyPortraitUrl',
          about: 'aboutImageUrl', profile: 'aboutImageUrl', aboutimageurl: 'aboutImageUrl',
        };
        const mappedKey = keyMap[field.toLowerCase()];
        if (mappedKey) {
          await dbSaveSiteContent(db, { [mappedKey]: uploadedUrl });
          await purgeHomeAndAlbumCache(url.origin);
        }
      }
      return json({ url: uploadedUrl, field });
    }

    // ================= ALBUMS =================
    if (rawPath === 'albums' && method === 'GET') {
      return json(await dbGetAlbums(db), 200, { 'Cache-Control': 'public, max-age=30' });
    }
    if ((rawPath === 'albums/layout' || rawPath === 'admin/albums/layout') && method === 'PUT') {
      const auth = await requireAdmin(request, env);
      if (auth instanceof Response) return auth;
      const layouts = (await request.json()) as Array<Record<string, any>>;
      for (const item of layouts || []) {
        if (!item?.id) continue;
        await db
          .prepare(
            `UPDATE albums SET
              x_pos = COALESCE(?, x_pos),
              y_pos = COALESCE(?, y_pos),
              width = COALESCE(?, width),
              height = COALESCE(?, height),
              rotation = COALESCE(?, rotation),
              z_index = COALESCE(?, z_index),
              background_color = COALESCE(?, background_color),
              updated_at = datetime('now')
             WHERE id = ? OR LOWER(name) = LOWER(?)`
          )
          .bind(
            item.xPos ?? item.x ?? item.x_pos ?? null,
            item.yPos ?? item.y ?? item.y_pos ?? null,
            item.width ?? null,
            item.height ?? null,
            item.rotation ?? item.rotate ?? null,
            item.zIndex ?? item.zindex ?? item.z_index ?? null,
            item.backgroundColor ?? item.bgColor ?? null,
            String(item.id),
            String(item.id)
          )
          .run();
      }
      await purgeHomeAndAlbumCache(url.origin);
      return new Response(null, { status: 200 });
    }

    if (rawPath === 'albums' && method === 'POST') {
      const auth = await requireAdmin(request, env);
      if (auth instanceof Response) return auth;
      let name = '', subtitle: string | null = null, description: string | null = null;
      let coverImage: string | null = null, backgroundColor: string | null = null;

      if ((request.headers.get('Content-Type') || '').includes('multipart/form-data')) {
        const fd = await request.formData();
        name = String(fd.get('title') || fd.get('name') || '').trim();
        subtitle = fd.get('subtitle') ? String(fd.get('subtitle')) : null;
        description = fd.get('description') ? String(fd.get('description')) : null;
        backgroundColor = fd.get('backgroundColor') ? String(fd.get('backgroundColor')) : null;
        coverImage = fd.get('coverImageUrl') ? String(fd.get('coverImageUrl')) : null;
        const file = fd.get('file');
        if (file instanceof File && file.size > 0) {
          coverImage = await uploadImageToCloudinary(file, 'albums', env);
        }
      } else {
        const b = (await request.json()) as Record<string, any>;
        name = String(b.title || b.name || '').trim();
        subtitle = b.subtitle ?? null;
        description = b.description ?? null;
        coverImage = b.coverImageUrl ?? b.coverImage ?? null;
        backgroundColor = b.backgroundColor ?? null;
      }
      if (!name) return errJson(400, 'Error de Validación', 'El nombre del álbum es obligatorio');

      let id = slugify(name);
      const exists = await db.prepare('SELECT id FROM albums WHERE id = ?').bind(id).first();
      if (exists) id = `${id}-${crypto.randomUUID().slice(0, 6)}`;

      const maxOrd = await db.prepare('SELECT COALESCE(MAX(display_order), 0) + 1 AS n FROM albums').first<{ n: number }>();
      await db
        .prepare(
          `INSERT INTO albums (id, name, subtitle, category, description, cover_image, display_order, background_color)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
        )
        .bind(id, name, subtitle, name, description, coverImage, maxOrd?.n ?? 1, backgroundColor)
        .run();

      await purgeHomeAndAlbumCache(url.origin, id);
      return json(await dbGetAlbumById(db, id), 201);
    }

    // Album sub-routes: albums/:id, albums/:id/photos, albums/:id/photos/:photoId, albums/:id/photos/reorder
    const albumMatch = rawPath.match(/^albums\/([^/]+)(?:\/(photos)(?:\/([^/]+))?)?$/);
    if (albumMatch) {
      const albumId = decodeURIComponent(albumMatch[1]);
      const sub = albumMatch[2];
      const third = albumMatch[3] ? decodeURIComponent(albumMatch[3]) : undefined;

      if (!sub && method === 'GET') {
        const alb = await dbGetAlbumById(db, albumId);
        if (!alb) return errJson(404, 'Recurso no encontrado', `Álbum no encontrado: ${albumId}`);
        return json(alb, 200, { 'Cache-Control': 'public, max-age=30' });
      }

      if (!sub && method === 'PUT') {
        const auth = await requireAdmin(request, env);
        if (auth instanceof Response) return auth;
        const curr = await dbGetAlbumById(db, albumId);
        if (!curr) return errJson(404, 'Recurso no encontrado', `Álbum no encontrado: ${albumId}`);

        let name = curr.name, subtitle = curr.subtitle ?? null, description = curr.description ?? null;
        let coverImage = curr.coverImage ?? null, backgroundColor = curr.backgroundColor ?? null;

        if ((request.headers.get('Content-Type') || '').includes('multipart/form-data')) {
          const fd = await request.formData();
          if (fd.get('title') || fd.get('name')) name = String(fd.get('title') || fd.get('name')).trim();
          if (fd.has('subtitle')) subtitle = String(fd.get('subtitle'));
          if (fd.has('description')) description = String(fd.get('description'));
          if (fd.has('backgroundColor')) backgroundColor = String(fd.get('backgroundColor'));
          if (fd.has('coverImageUrl')) coverImage = String(fd.get('coverImageUrl'));
          const file = fd.get('file');
          if (file instanceof File && file.size > 0) {
            const old = coverImage;
            coverImage = await uploadImageToCloudinary(file, 'albums', env);
            if (old && old !== coverImage) await deleteImageFromCloudinary(old, env);
          }
        } else {
          const b = (await request.json()) as Record<string, any>;
          if (b.title || b.name) name = String(b.title || b.name).trim();
          if (b.subtitle !== undefined) subtitle = b.subtitle;
          if (b.description !== undefined) description = b.description;
          if (b.coverImageUrl !== undefined || b.coverImage !== undefined) coverImage = b.coverImageUrl ?? b.coverImage;
          if (b.backgroundColor !== undefined) backgroundColor = b.backgroundColor;
        }

        await db
          .prepare(
            `UPDATE albums SET name=?, subtitle=?, category=?, description=?, cover_image=?, background_color=?, updated_at=datetime('now')
             WHERE id=?`
          )
          .bind(name, subtitle, name, description, coverImage, backgroundColor, curr.id)
          .run();

        await purgeHomeAndAlbumCache(url.origin, curr.id);
        return json(await dbGetAlbumById(db, curr.id));
      }

      if (!sub && method === 'DELETE') {
        const auth = await requireAdmin(request, env);
        if (auth instanceof Response) return auth;
        const curr = await dbGetAlbumById(db, albumId);
        if (!curr) return errJson(404, 'Recurso no encontrado', `Álbum no encontrado: ${albumId}`);
        await db.batch([
          db.prepare('DELETE FROM album_photos WHERE album_id = ?').bind(curr.id),
          db.prepare('DELETE FROM albums WHERE id = ?').bind(curr.id),
        ]);
        await purgeHomeAndAlbumCache(url.origin, curr.id);
        return new Response(null, { status: 204 });
      }

      if (sub === 'photos' && !third && method === 'POST') {
        const auth = await requireAdmin(request, env);
        if (auth instanceof Response) return auth;
        const curr = await dbGetAlbumById(db, albumId);
        if (!curr) return errJson(404, 'Recurso no encontrado', `Álbum no encontrado: ${albumId}`);
        const maxOrd = await db
          .prepare('SELECT COALESCE(MAX(display_order), 0) AS n FROM album_photos WHERE album_id = ?')
          .bind(curr.id)
          .first<{ n: number }>();
        let order = maxOrd?.n ?? 0;

        if ((request.headers.get('Content-Type') || '').includes('multipart/form-data')) {
          const fd = await request.formData();
          const caption = fd.get('caption') ? String(fd.get('caption')) : null;
          const orientation = String(fd.get('orientation') || 'portrait');
          const files = [...fd.getAll('files'), ...fd.getAll('file')].filter((f): f is File => f instanceof File && f.size > 0);
          if (files.length === 0) return errJson(400, 'Parámetro Inválido', "Debe adjuntar al menos un archivo en 'files'");

          const created = [];
          for (const file of files) {
            const imgUrl = await uploadImageToCloudinary(file, `albums/${curr.id}`, env);
            order++;
            const pid = crypto.randomUUID();
            await db
              .prepare(
                `INSERT INTO album_photos (id, album_id, image_url, caption, orientation, display_order)
                 VALUES (?, ?, ?, ?, ?, ?)`
              )
              .bind(pid, curr.id, imgUrl, caption, orientation, order)
              .run();
            created.push({ id: pid, albumId: curr.id, imageUrl: imgUrl, caption, orientation, displayOrder: order, order, rotation: 0, zIndex: 1 });
          }
          await purgeHomeAndAlbumCache(url.origin, curr.id);
          return json(created, 201);
        }

        const b = (await request.json()) as Record<string, any>;
        const imgUrl = String(b.imageUrl || '').trim();
        if (!imgUrl) return errJson(400, 'Error de Validación', 'imageUrl es obligatorio');
        order++;
        const pid = crypto.randomUUID();
        const orientation = String(b.orientation || 'portrait');
        await db
          .prepare(
            `INSERT INTO album_photos (id, album_id, image_url, caption, orientation, display_order)
             VALUES (?, ?, ?, ?, ?, ?)`
          )
          .bind(pid, curr.id, imgUrl, b.caption ?? null, orientation, order)
          .run();
        await purgeHomeAndAlbumCache(url.origin, curr.id);
        return json({ id: pid, albumId: curr.id, imageUrl: imgUrl, caption: b.caption ?? null, orientation, displayOrder: order, order, rotation: 0, zIndex: 1 }, 201);
      }

      if (sub === 'photos' && third === 'reorder' && method === 'PUT') {
        const auth = await requireAdmin(request, env);
        if (auth instanceof Response) return auth;
        const body = (await request.json()) as { items?: Array<{ id: string; order: number }> };
        for (const it of body.items || []) {
          await db.prepare('UPDATE album_photos SET display_order = ? WHERE id = ?').bind(it.order, it.id).run();
        }
        await purgeHomeAndAlbumCache(url.origin, albumId);
        return new Response(null, { status: 200 });
      }

      if (sub === 'photos' && third && method === 'DELETE') {
        const auth = await requireAdmin(request, env);
        if (auth instanceof Response) return auth;
        const pRow = await db.prepare('SELECT image_url FROM album_photos WHERE id = ?').bind(third).first<{ image_url: string }>();
        if (pRow) {
          await db.prepare('DELETE FROM album_photos WHERE id = ?').bind(third).run();
          if (pRow.image_url) await deleteImageFromCloudinary(pRow.image_url, env);
          await purgeHomeAndAlbumCache(url.origin, albumId);
          return new Response(null, { status: 204 });
        }
        return errJson(404, 'Recurso no encontrado', `Foto no encontrada: ${third}`);
      }
    }

    // ================= PHOTOS & CANVAS LAYOUT =================
    if ((rawPath === 'photos/layout' || rawPath === 'admin/photos/layout') && method === 'PUT') {
      const auth = await requireAdmin(request, env);
      if (auth instanceof Response) return auth;
      const layouts = (await request.json()) as Array<Record<string, any>>;
      for (const item of layouts || []) {
        if (!item?.id) continue;
        await db
          .prepare(
            `UPDATE album_photos SET
              x = COALESCE(?, x), y = COALESCE(?, y),
              width = COALESCE(?, width), height = COALESCE(?, height),
              z_index = COALESCE(?, z_index), rotation = COALESCE(?, rotation)
             WHERE id = ?`
          )
          .bind(
            item.x ?? null,
            item.y ?? null,
            item.width ?? null,
            item.height ?? null,
            item.zIndex ?? item.zindex ?? null,
            item.rotation ?? item.rotate ?? null,
            String(item.id)
          )
          .run();
      }
      await purgeHomeAndAlbumCache(url.origin);
      return new Response(null, { status: 200 });
    }

    if ((rawPath === 'photos' || rawPath === 'admin/photos') && method === 'POST') {
      const auth = await requireAdmin(request, env);
      if (auth instanceof Response) return auth;
      let title = '', category = 'Portfolio', description: string | null = null, imageUrl = '';
      if ((request.headers.get('Content-Type') || '').includes('multipart/form-data')) {
        const fd = await request.formData();
        title = String(fd.get('title') || '').trim();
        category = String(fd.get('category') || 'Portfolio').trim();
        description = fd.get('description') ? String(fd.get('description')) : null;
        imageUrl = String(fd.get('imageUrl') || '').trim();
        const file = fd.get('file');
        if (file instanceof File && file.size > 0) {
          imageUrl = await uploadImageToCloudinary(file, 'photos', env);
        }
      } else {
        const b = (await request.json()) as Record<string, any>;
        title = String(b.title || '').trim();
        category = String(b.category || 'Portfolio').trim();
        description = b.description ?? null;
        imageUrl = String(b.imageUrl || '').trim();
      }
      if (!title || !imageUrl) return errJson(400, 'Error de Validación', 'Título e imagen son obligatorios');
      const id = `photo-${Date.now()}-${crypto.randomUUID().slice(0, 4)}`;
      await db
        .prepare('INSERT INTO photos (id, title, category, price, image_url, thumbnail_url, description) VALUES (?, ?, ?, 1, ?, ?, ?)')
        .bind(id, title, category, imageUrl, imageUrl, description)
        .run();
      // Also attach to matching album if one exists by name/id
      const matchingAlbum = await dbGetAlbumById(db, category);
      if (matchingAlbum) {
        const maxOrd = await db
          .prepare('SELECT COALESCE(MAX(display_order), 0) + 1 AS n FROM album_photos WHERE album_id = ?')
          .bind(matchingAlbum.id)
          .first<{ n: number }>();
        await db
          .prepare('INSERT INTO album_photos (id, album_id, image_url, caption, orientation, display_order) VALUES (?, ?, ?, ?, ?, ?)')
          .bind(crypto.randomUUID(), matchingAlbum.id, imageUrl, title, 'portrait', maxOrd?.n ?? 1)
          .run();
        await purgeHomeAndAlbumCache(url.origin, matchingAlbum.id);
      }
      return json({ id, title, category, price: 1, imageUrl, thumbnailUrl: imageUrl, description }, 201);
    }

    // ================= PHYSICAL STORE CONFIG =================
    if (rawPath === 'physical-store/config' && method === 'GET') {
      return json(await dbGetPhysicalStoreConfig(db), 200, { 'Cache-Control': 'public, max-age=30' });
    }
    if (rawPath === 'physical-store/config' && method === 'PUT') {
      const auth = await requireAdmin(request, env);
      if (auth instanceof Response) return auth;
      const b = (await request.json()) as Record<string, any>;
      const curr = await dbGetPhysicalStoreConfig(db);
      const nextTitle = b.sectionTitle ?? curr.sectionTitle;
      const nextSub = b.sectionSubtitle ?? curr.sectionSubtitle;
      const bgType = b.backgroundStyle?.type ?? curr.backgroundStyle.type;
      const bgValue = b.backgroundStyle?.value ?? curr.backgroundStyle.value;
      const wa = b.whatsappNumber ?? curr.whatsappNumber;
      const vis = b.isVisible !== undefined ? Boolean(b.isVisible) : curr.isVisible;
      await db
        .prepare(
          `UPDATE physical_store_config SET section_title=?, section_subtitle=?, bg_type=?, bg_value=?, whatsapp_number=?, is_visible=?, updated_at=datetime('now') WHERE id = 1`
        )
        .bind(nextTitle, nextSub, bgType, bgValue, wa, vis ? 1 : 0)
        .run();
      await purgeHomeAndAlbumCache(url.origin);
      return json(await dbGetPhysicalStoreConfig(db));
    }
    if (rawPath === 'physical-store/upload-bg' && method === 'POST') {
      const auth = await requireAdmin(request, env);
      if (auth instanceof Response) return auth;
      const fd = await request.formData();
      const file = fd.get('file');
      if (!(file instanceof File)) return errJson(400, 'Parámetro Inválido', "El archivo 'file' es obligatorio");
      const uploadedUrl = await uploadImageToCloudinary(file, 'physical-store', env);
      await db.prepare("UPDATE physical_store_config SET bg_type='image', bg_value=?, updated_at=datetime('now') WHERE id = 1").bind(uploadedUrl).run();
      await purgeHomeAndAlbumCache(url.origin);
      return json({ url: uploadedUrl });
    }

    // ================= PHYSICAL PHOTOS =================
    if (rawPath === 'physical-photos' && method === 'GET') {
      return json(await dbGetPhysicalPhotos(db, false), 200, { 'Cache-Control': 'public, max-age=30' });
    }
    if (rawPath === 'physical-photos/admin' && method === 'GET') {
      const auth = await requireAdmin(request, env);
      if (auth instanceof Response) return auth;
      return json(await dbGetPhysicalPhotos(db, true));
    }
    if (rawPath === 'physical-photos' && method === 'POST') {
      const auth = await requireAdmin(request, env);
      if (auth instanceof Response) return auth;
      let title = '', imageUrl = '', currency = 'ARS', mercadoPagoUrl: string | null = null;
      let price = 0, isActive = true, isSoldOut = false, attrsJson = '[]';
      if ((request.headers.get('Content-Type') || '').includes('multipart/form-data')) {
        const fd = await request.formData();
        title = String(fd.get('title') || '').trim();
        price = Number(fd.get('price') || 0);
        currency = String(fd.get('currency') || 'ARS');
        isActive = String(fd.get('isActive') ?? 'true') !== 'false';
        isSoldOut = String(fd.get('isSoldOut') ?? 'false') === 'true';
        mercadoPagoUrl = fd.get('mercadoPagoUrl') ? String(fd.get('mercadoPagoUrl')) : null;
        attrsJson = String(fd.get('customAttributesJson') || '[]');
        imageUrl = String(fd.get('imageUrl') || '').trim();
        const file = fd.get('file');
        if (file instanceof File && file.size > 0) {
          imageUrl = await uploadImageToCloudinary(file, 'physical-photos', env);
        }
      } else {
        const b = (await request.json()) as Record<string, any>;
        title = String(b.title || '').trim();
        price = Number(b.price || 0);
        currency = String(b.currency || 'ARS');
        isActive = b.isActive !== false;
        isSoldOut = Boolean(b.isSoldOut);
        mercadoPagoUrl = b.mercadoPagoUrl ?? null;
        imageUrl = String(b.imageUrl || '').trim();
        attrsJson = JSON.stringify(b.customAttributes || []);
      }
      if (!title || !(price > 0) || !imageUrl) return errJson(400, 'Error de Validación', 'Título, precio e imagen son obligatorios');
      const id = `phys-${crypto.randomUUID().replace(/-/g, '').slice(0, 12)}`;
      await db
        .prepare(
          `INSERT INTO physical_photos (id, title, image_url, price, currency, is_active, is_sold_out, mercado_pago_url, custom_attributes_json)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`
        )
        .bind(id, title, imageUrl, price, currency, isActive ? 1 : 0, isSoldOut ? 1 : 0, mercadoPagoUrl, attrsJson)
        .run();
      await purgeHomeAndAlbumCache(url.origin);
      return json(await dbGetPhysicalPhotoById(db, id), 201);
    }

    const physMatch = rawPath.match(/^physical-photos\/([^/]+)(?:\/(preference))?$/);
    if (physMatch) {
      const pid = decodeURIComponent(physMatch[1]);
      const action = physMatch[2];

      if (action === 'preference' && method === 'POST') {
        if (!checkRateLimit(`mp:${clientIp}`, 10, 5)) {
          return errJson(429, 'Demasiadas Solicitudes', 'Intentá nuevamente en unos segundos.');
        }
        const photo = await dbGetPhysicalPhotoById(db, pid);
        if (!photo) return errJson(404, 'Recurso no encontrado', `Obra no encontrada: ${pid}`);
        if (photo.isSoldOut) return errJson(400, 'Obra agotada', 'Esta obra se encuentra agotada.');
        if (photo.mercadoPagoUrl && /^https?:\/\//i.test(photo.mercadoPagoUrl)) {
          return json({ preferenceId: `manual-${pid}`, id: `manual-${pid}`, initPoint: photo.mercadoPagoUrl, sandboxInitPoint: photo.mercadoPagoUrl });
        }
        if (!env.MERCADOPAGO_ACCESS_TOKEN) {
          return errJson(503, 'Mercado Pago no configurado', 'Configurá MERCADOPAGO_ACCESS_TOKEN en Cloudflare Secrets o cargá un link manual de Mercado Pago en la obra.');
        }
        const qty = Math.min(2, Math.max(1, Number(url.searchParams.get('quantity') || 1)));
        const frontUrl = (env.FRONTEND_URL || url.origin).replace(/\/+$/, '');
        const mpRes = await fetch('https://api.mercadopago.com/checkout/preferences', {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${env.MERCADOPAGO_ACCESS_TOKEN}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            items: [
              {
                id: photo.id,
                title: `Copia Física: ${photo.title}`,
                description: 'Impresión fotográfica Fine Art de autor firmada',
                quantity: qty,
                unit_price: photo.price,
                currency_id: photo.currency || 'ARS',
              },
            ],
            back_urls: {
              success: `${frontUrl}/?status=approved`,
              failure: `${frontUrl}/?status=rejected`,
              pending: `${frontUrl}/?status=pending`,
            },
            auto_return: 'approved',
            external_reference: `PHYSICAL-${photo.id}-${Date.now()}`,
          }),
        });
        const mpBody = (await mpRes.json().catch(() => null)) as any;
        if (!mpRes.ok || !mpBody?.init_point) {
          return errJson(502, 'Error Mercado Pago', mpBody?.message || 'No se pudo crear la preferencia de pago.');
        }
        return json({ preferenceId: mpBody.id, id: mpBody.id, initPoint: mpBody.init_point, sandboxInitPoint: mpBody.sandbox_init_point });
      }

      if (!action && method === 'PUT') {
        const auth = await requireAdmin(request, env);
        if (auth instanceof Response) return auth;
        const curr = await dbGetPhysicalPhotoById(db, pid);
        if (!curr) return errJson(404, 'Recurso no encontrado', `Obra no encontrada: ${pid}`);
        let title = curr.title, imageUrl = curr.imageUrl, price = curr.price, currency = curr.currency;
        let isActive = curr.isActive, isSoldOut = curr.isSoldOut, mercadoPagoUrl = curr.mercadoPagoUrl ?? null;
        let attrsJson = JSON.stringify(curr.customAttributes || []);

        if ((request.headers.get('Content-Type') || '').includes('multipart/form-data')) {
          const fd = await request.formData();
          if (fd.get('title')) title = String(fd.get('title')).trim();
          if (fd.get('price')) price = Number(fd.get('price'));
          if (fd.get('currency')) currency = String(fd.get('currency'));
          if (fd.has('isActive')) isActive = String(fd.get('isActive')) !== 'false';
          if (fd.has('isSoldOut')) isSoldOut = String(fd.get('isSoldOut')) === 'true';
          if (fd.has('mercadoPagoUrl')) mercadoPagoUrl = String(fd.get('mercadoPagoUrl')) || null;
          if (fd.has('customAttributesJson')) attrsJson = String(fd.get('customAttributesJson'));
          if (fd.get('imageUrl')) imageUrl = String(fd.get('imageUrl')).trim();
          const file = fd.get('file');
          if (file instanceof File && file.size > 0) {
            imageUrl = await uploadImageToCloudinary(file, 'physical-photos', env);
          }
        } else {
          const b = (await request.json()) as Record<string, any>;
          if (b.title) title = String(b.title).trim();
          if (b.price > 0) price = Number(b.price);
          if (b.currency) currency = String(b.currency);
          if (b.isActive !== undefined) isActive = Boolean(b.isActive);
          if (b.isSoldOut !== undefined) isSoldOut = Boolean(b.isSoldOut);
          if (b.mercadoPagoUrl !== undefined) mercadoPagoUrl = b.mercadoPagoUrl;
          if (b.imageUrl) imageUrl = String(b.imageUrl).trim();
          if (b.customAttributes !== undefined) attrsJson = JSON.stringify(b.customAttributes);
        }

        await db
          .prepare(
            `UPDATE physical_photos SET title=?, image_url=?, price=?, currency=?, is_active=?, is_sold_out=?, mercado_pago_url=?, custom_attributes_json=? WHERE id=?`
          )
          .bind(title, imageUrl, price, currency, isActive ? 1 : 0, isSoldOut ? 1 : 0, mercadoPagoUrl, attrsJson, pid)
          .run();
        await purgeHomeAndAlbumCache(url.origin);
        return json(await dbGetPhysicalPhotoById(db, pid));
      }

      if (!action && method === 'DELETE') {
        const auth = await requireAdmin(request, env);
        if (auth instanceof Response) return auth;
        await db.prepare('DELETE FROM physical_photos WHERE id = ?').bind(pid).run();
        await purgeHomeAndAlbumCache(url.origin);
        return new Response(null, { status: 204 });
      }
    }

    // ================= CONTACT MESSAGES =================
    if (rawPath === 'contact' && method === 'POST') {
      if (!checkRateLimit(`contact:${clientIp}`, 10, 5)) {
        return errJson(429, 'Demasiadas Solicitudes', 'Esperá unos segundos antes de enviar otro mensaje.');
      }
      const b = (await request.json().catch(() => null)) as Record<string, any> | null;
      if (!b) return errJson(400, 'Parámetro Inválido', 'JSON inválido');
      // Honeypot
      if (typeof b.website === 'string' && b.website.trim() !== '') {
        return json({ success: true, message: 'Mensaje enviado exitosamente', id: 0 });
      }
      const name = String(b.name || '').trim();
      const email = String(b.email || '').trim();
      const subject = b.subject ? String(b.subject).trim() : null;
      const message = String(b.message || '').trim();
      if (!name || !email || !message) {
        return errJson(400, 'Error de Validación', 'Nombre, email y mensaje son obligatorios.');
      }

      const res = await db
        .prepare('INSERT INTO contact_messages (name, email, subject, message) VALUES (?, ?, ?, ?)')
        .bind(name, email, subject, message)
        .run();
      const id = res.meta?.last_row_id ?? 0;

      // Optional Brevo email notification when BREVO_API_KEY secret is configured
      if (env.BREVO_API_KEY?.trim()) {
        const mailTo = env.MAIL_TO || 'julietamarateo4@gmail.com';
        await fetch('https://api.brevo.com/v3/smtp/email', {
          method: 'POST',
          headers: { 'api-key': env.BREVO_API_KEY.trim(), 'Content-Type': 'application/json' },
          body: JSON.stringify({
            sender: { name: 'Portfolio Contacto', email: mailTo },
            to: [{ email: mailTo }],
            replyTo: { email, name },
            subject: subject ? `Portfolio: ${subject}` : 'Nuevo mensaje de contacto en el Portfolio',
            htmlContent: `<p><strong>Nombre:</strong> ${escapeHtml(name)}</p><p><strong>Email:</strong> ${escapeHtml(email)}</p><p><strong>Mensaje:</strong><br>${escapeHtml(message).replace(/\r?\n/g, '<br>')}</p>`,
          }),
        }).catch(() => {});
      }

      return json({ success: true, message: 'Mensaje enviado exitosamente', id });
    }

    if (rawPath === 'contact' && method === 'GET') {
      const auth = await requireAdmin(request, env);
      if (auth instanceof Response) return auth;
      return json(await dbGetContactMessages(db));
    }

    const contactMatch = rawPath.match(/^contact\/(\d+)(?:\/(read))?$/);
    if (contactMatch) {
      const auth = await requireAdmin(request, env);
      if (auth instanceof Response) return auth;
      const cid = Number(contactMatch[1]);
      if (contactMatch[2] === 'read' && method === 'PATCH') {
        await db.prepare('UPDATE contact_messages SET is_read = 1 WHERE id = ?').bind(cid).run();
        return json({ id: cid, read: true });
      }
      if (!contactMatch[2] && method === 'DELETE') {
        await db.prepare('DELETE FROM contact_messages WHERE id = ?').bind(cid).run();
        return new Response(null, { status: 204 });
      }
    }

    // ================= MERCADO PAGO WEBHOOK =================
    if (rawPath === 'mercadopago/webhook' && method === 'POST') {
      if (env.MP_WEBHOOK_SECRET) {
        const xSig = request.headers.get('x-signature') || '';
        const xReqId = request.headers.get('x-request-id') || '';
        const dataId = url.searchParams.get('data.id') || url.searchParams.get('id') || '';
        const parts = Object.fromEntries(xSig.split(',').map(p => p.trim().split('=')));
        if (parts.ts && parts.v1 && dataId) {
          const expected = await hmacSha256Hex(
            env.MP_WEBHOOK_SECRET,
            `id:${dataId.toLowerCase()};request-id:${xReqId};ts:${parts.ts};`
          );
          if (expected !== parts.v1) return new Response(null, { status: 200 });
        }
      }
      return new Response(null, { status: 200 });
    }

    return errJson(404, 'Ruta no encontrada', `Endpoint no encontrado: /api/${rawPath}`);
  } catch (err: any) {
    return errJson(500, 'Error Interno del Servidor', err?.message || 'Error inesperado');
  }
};

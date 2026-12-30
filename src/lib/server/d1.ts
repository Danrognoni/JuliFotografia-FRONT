import type {
  Album,
  AlbumPhoto,
  ContactMessage,
  CustomAttribute,
  PhysicalPhotoItem,
  PhysicalStoreConfig,
  SiteContent,
} from '../types';
import {
  defaultAlbums,
  defaultPhysicalPhotos,
  defaultPhysicalStoreConfig,
  defaultSiteContent,
} from '../defaults';
import { hashPassword } from './crypto';

export interface WorkerEnv {
  DB?: D1Database;
  APP_JWT_SECRET?: string;
  ADMIN_EMAIL?: string;
  ADMIN_PASSWORD?: string;
  FRONTEND_URL?: string;
  CLOUDINARY_CLOUD_NAME?: string;
  CLOUDINARY_API_KEY?: string;
  CLOUDINARY_API_SECRET?: string;
  MERCADOPAGO_ACCESS_TOKEN?: string;
  MERCADOPAGO_PUBLIC_KEY?: string;
  MERCADOPAGO_COLLECTOR_ID?: string;
  MP_WEBHOOK_SECRET?: string;
  BREVO_API_KEY?: string;
  MAIL_TO?: string;
}

const SCHEMA_STATEMENTS = [
  `CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    email TEXT NOT NULL UNIQUE,
    password_hash TEXT NOT NULL,
    role TEXT NOT NULL DEFAULT 'ROLE_ADMIN',
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  )`,
  `CREATE TABLE IF NOT EXISTS site_content (
    id INTEGER PRIMARY KEY,
    json_data TEXT NOT NULL,
    updated_at TEXT NOT NULL DEFAULT (datetime('now'))
  )`,
  `CREATE TABLE IF NOT EXISTS albums (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    subtitle TEXT,
    category TEXT,
    description TEXT,
    cover_image TEXT,
    display_order INTEGER NOT NULL DEFAULT 0,
    x_pos REAL,
    y_pos REAL,
    width REAL,
    height REAL,
    rotation REAL NOT NULL DEFAULT 0,
    z_index INTEGER NOT NULL DEFAULT 1,
    background_color TEXT,
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    updated_at TEXT NOT NULL DEFAULT (datetime('now'))
  )`,
  `CREATE TABLE IF NOT EXISTS album_photos (
    id TEXT PRIMARY KEY,
    album_id TEXT NOT NULL,
    image_url TEXT NOT NULL,
    caption TEXT,
    orientation TEXT NOT NULL DEFAULT 'portrait',
    display_order INTEGER NOT NULL DEFAULT 0,
    x REAL,
    y REAL,
    width REAL,
    height REAL,
    rotation REAL NOT NULL DEFAULT 0,
    z_index INTEGER NOT NULL DEFAULT 1,
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    FOREIGN KEY (album_id) REFERENCES albums(id) ON DELETE CASCADE
  )`,
  `CREATE INDEX IF NOT EXISTS idx_album_photos_album ON album_photos (album_id, display_order)`,
  `CREATE TABLE IF NOT EXISTS photos (
    id TEXT PRIMARY KEY,
    title TEXT NOT NULL,
    category TEXT NOT NULL,
    price REAL NOT NULL DEFAULT 1,
    image_url TEXT NOT NULL,
    thumbnail_url TEXT,
    description TEXT,
    dimensions TEXT,
    technical_sheet TEXT,
    camera TEXT,
    lens TEXT,
    aperture TEXT,
    shutter TEXT,
    iso TEXT,
    in_stock INTEGER NOT NULL DEFAULT 1,
    badge TEXT,
    featured INTEGER NOT NULL DEFAULT 0,
    x REAL,
    y REAL,
    width REAL,
    height REAL,
    rotation REAL NOT NULL DEFAULT 0,
    z_index INTEGER NOT NULL DEFAULT 1,
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  )`,
  `CREATE TABLE IF NOT EXISTS physical_store_config (
    id INTEGER PRIMARY KEY,
    section_title TEXT NOT NULL,
    section_subtitle TEXT,
    bg_type TEXT NOT NULL DEFAULT 'color',
    bg_value TEXT NOT NULL DEFAULT '#11100f',
    whatsapp_number TEXT,
    is_visible INTEGER NOT NULL DEFAULT 1,
    updated_at TEXT NOT NULL DEFAULT (datetime('now'))
  )`,
  `CREATE TABLE IF NOT EXISTS physical_photos (
    id TEXT PRIMARY KEY,
    title TEXT NOT NULL,
    image_url TEXT NOT NULL,
    price REAL NOT NULL,
    currency TEXT NOT NULL DEFAULT 'ARS',
    is_active INTEGER NOT NULL DEFAULT 1,
    is_sold_out INTEGER NOT NULL DEFAULT 0,
    mercado_pago_url TEXT,
    custom_attributes_json TEXT NOT NULL DEFAULT '[]',
    display_order INTEGER NOT NULL DEFAULT 0,
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  )`,
  `CREATE TABLE IF NOT EXISTS contact_messages (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    email TEXT NOT NULL,
    subject TEXT,
    message TEXT NOT NULL,
    is_read INTEGER NOT NULL DEFAULT 0,
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  )`,
];

let schemaBootstrapped = false;

export async function ensureD1Ready(db: D1Database, env?: WorkerEnv): Promise<void> {
  if (schemaBootstrapped) return;
  await db.batch(SCHEMA_STATEMENTS.map(sql => db.prepare(sql)));

  // Seed admin user if empty
  const adminEmail = (env?.ADMIN_EMAIL || 'julietamarateo4@gmail.com').trim().toLowerCase();
  const userRow = await db.prepare('SELECT id FROM users WHERE LOWER(email) = ? LIMIT 1').bind(adminEmail).first();
  if (!userRow) {
    const initialPass = env?.ADMIN_PASSWORD || '12345678';
    const hash = await hashPassword(initialPass);
    await db
      .prepare('INSERT INTO users (email, password_hash, role) VALUES (?, ?, ?)')
      .bind(adminEmail, hash, 'ROLE_ADMIN')
      .run();
  }

  // Seed site_content if empty
  const scRow = await db.prepare('SELECT id FROM site_content WHERE id = 1').first();
  if (!scRow) {
    await db
      .prepare('INSERT INTO site_content (id, json_data) VALUES (1, ?)')
      .bind(JSON.stringify(defaultSiteContent))
      .run();
  }

  // Seed albums + 30 photos if empty
  const albCnt = await db.prepare('SELECT COUNT(*) as c FROM albums').first<{ c: number }>();
  if (!albCnt || albCnt.c === 0) {
    const stmts: D1PreparedStatement[] = [];
    for (let i = 0; i < defaultAlbums.length; i++) {
      const a = defaultAlbums[i];
      stmts.push(
        db
          .prepare(
            `INSERT OR IGNORE INTO albums (id, name, subtitle, category, description, cover_image, display_order, x_pos, y_pos, width, height, rotation, z_index, background_color)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
          )
          .bind(
            a.id,
            a.name,
            a.subtitle ?? null,
            a.category ?? a.name,
            a.description ?? null,
            a.coverImage ?? a.coverImageUrl ?? null,
            a.displayOrder ?? i,
            a.xPos ?? null,
            a.yPos ?? null,
            a.width ?? null,
            a.height ?? null,
            a.rotation ?? 0,
            a.zIndex ?? 1,
            a.backgroundColor ?? null
          )
      );
      for (const p of a.photos || []) {
        stmts.push(
          db
            .prepare(
              `INSERT OR IGNORE INTO album_photos (id, album_id, image_url, caption, orientation, display_order, x, y, width, height, rotation, z_index)
               VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
            )
            .bind(
              p.id,
              a.id,
              p.imageUrl,
              p.caption ?? null,
              p.orientation || 'portrait',
              p.displayOrder ?? p.order ?? 0,
              p.x ?? null,
              p.y ?? null,
              p.width ?? null,
              p.height ?? null,
              p.rotation ?? 0,
              p.zIndex ?? 1
            )
        );
      }
    }
    if (stmts.length > 0) await db.batch(stmts);
  }

  // Seed physical store config if empty
  const psCfg = await db.prepare('SELECT id FROM physical_store_config WHERE id = 1').first();
  if (!psCfg) {
    await db
      .prepare(
        `INSERT INTO physical_store_config (id, section_title, section_subtitle, bg_type, bg_value, whatsapp_number, is_visible)
         VALUES (1, ?, ?, ?, ?, ?, ?)`
      )
      .bind(
        defaultPhysicalStoreConfig.sectionTitle,
        defaultPhysicalStoreConfig.sectionSubtitle,
        defaultPhysicalStoreConfig.backgroundStyle.type,
        defaultPhysicalStoreConfig.backgroundStyle.value,
        defaultPhysicalStoreConfig.whatsappNumber,
        defaultPhysicalStoreConfig.isVisible ? 1 : 0
      )
      .run();
  }

  // Seed physical photos if empty
  const ppCnt = await db.prepare('SELECT COUNT(*) as c FROM physical_photos').first<{ c: number }>();
  if (!ppCnt || ppCnt.c === 0) {
    const stmts = defaultPhysicalPhotos.map(p =>
      db
        .prepare(
          `INSERT OR IGNORE INTO physical_photos (id, title, image_url, price, currency, is_active, is_sold_out, mercado_pago_url, custom_attributes_json, display_order)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
        )
        .bind(
          p.id,
          p.title,
          p.imageUrl,
          p.price,
          p.currency,
          p.isActive ? 1 : 0,
          p.isSoldOut ? 1 : 0,
          p.mercadoPagoUrl ?? null,
          JSON.stringify(p.customAttributes || []),
          p.displayOrder ?? 0
        )
    );
    await db.batch(stmts);
  }

  schemaBootstrapped = true;
}

export async function dbGetSiteContent(db: D1Database): Promise<SiteContent> {
  await ensureD1Ready(db);
  const row = await db.prepare('SELECT json_data FROM site_content WHERE id = 1').first<{ json_data: string }>();
  if (!row?.json_data) return { ...defaultSiteContent };
  try {
    return { ...defaultSiteContent, ...(JSON.parse(row.json_data) as SiteContent) };
  } catch {
    return { ...defaultSiteContent };
  }
}

export async function dbSaveSiteContent(db: D1Database, patch: Partial<SiteContent>): Promise<SiteContent> {
  const curr = await dbGetSiteContent(db);
  const merged: SiteContent = { ...curr, ...patch };
  await db
    .prepare(`INSERT INTO site_content (id, json_data, updated_at) VALUES (1, ?, datetime('now'))
              ON CONFLICT(id) DO UPDATE SET json_data = excluded.json_data, updated_at = datetime('now')`)
    .bind(JSON.stringify(merged))
    .run();
  return merged;
}

function mapPhotoRow(r: Record<string, any>): AlbumPhoto {
  return {
    id: String(r.id),
    albumId: String(r.album_id),
    imageUrl: String(r.image_url),
    caption: r.caption ?? null,
    orientation: String(r.orientation || 'portrait'),
    displayOrder: Number(r.display_order ?? 0),
    order: Number(r.display_order ?? 0),
    x: r.x != null ? Number(r.x) : null,
    y: r.y != null ? Number(r.y) : null,
    width: r.width != null ? Number(r.width) : null,
    height: r.height != null ? Number(r.height) : null,
    rotation: r.rotation != null ? Number(r.rotation) : 0,
    zIndex: r.z_index != null ? Number(r.z_index) : 1,
    createdAt: r.created_at ? String(r.created_at) : undefined,
  };
}

function mapAlbumRow(r: Record<string, any>, photos: AlbumPhoto[]): Album {
  return {
    id: String(r.id),
    name: String(r.name),
    title: String(r.name),
    subtitle: r.subtitle ?? null,
    category: String(r.category || r.name),
    description: r.description ?? null,
    coverImage: r.cover_image ?? null,
    coverImageUrl: r.cover_image ?? null,
    displayOrder: Number(r.display_order ?? 0),
    order: Number(r.display_order ?? 0),
    xPos: r.x_pos != null ? Number(r.x_pos) : null,
    yPos: r.y_pos != null ? Number(r.y_pos) : null,
    width: r.width != null ? Number(r.width) : null,
    height: r.height != null ? Number(r.height) : null,
    rotation: r.rotation != null ? Number(r.rotation) : 0,
    zIndex: r.z_index != null ? Number(r.z_index) : 1,
    backgroundColor: r.background_color ?? null,
    photos,
    photoUrls: [],
    count: photos.length,
    createdAt: r.created_at ? String(r.created_at) : undefined,
    updatedAt: r.updated_at ? String(r.updated_at) : undefined,
  };
}

export async function dbGetAlbums(db: D1Database): Promise<Album[]> {
  await ensureD1Ready(db);
  const [albs, allPhotos] = await Promise.all([
    db.prepare('SELECT * FROM albums ORDER BY display_order ASC, created_at ASC').all<Record<string, any>>(),
    db.prepare('SELECT * FROM album_photos ORDER BY display_order ASC, created_at ASC').all<Record<string, any>>(),
  ]);

  const byAlbum = new Map<string, AlbumPhoto[]>();
  for (const row of allPhotos.results || []) {
    const p = mapPhotoRow(row);
    const list = byAlbum.get(p.albumId!) || [];
    list.push(p);
    byAlbum.set(p.albumId!, list);
  }

  return (albs.results || []).map(r => mapAlbumRow(r, byAlbum.get(String(r.id)) || []));
}

export async function dbGetAlbumById(db: D1Database, idOrName: string): Promise<Album | null> {
  await ensureD1Ready(db);
  const row = await db
    .prepare('SELECT * FROM albums WHERE id = ? OR LOWER(name) = LOWER(?) LIMIT 1')
    .bind(idOrName, idOrName)
    .first<Record<string, any>>();
  if (!row) return null;
  const photosRes = await db
    .prepare('SELECT * FROM album_photos WHERE album_id = ? ORDER BY display_order ASC, created_at ASC')
    .bind(String(row.id))
    .all<Record<string, any>>();
  return mapAlbumRow(row, (photosRes.results || []).map(mapPhotoRow));
}

export async function dbGetPhysicalStoreConfig(db: D1Database): Promise<PhysicalStoreConfig> {
  await ensureD1Ready(db);
  const row = await db.prepare('SELECT * FROM physical_store_config WHERE id = 1').first<Record<string, any>>();
  if (!row) return { ...defaultPhysicalStoreConfig };
  return {
    sectionTitle: String(row.section_title || defaultPhysicalStoreConfig.sectionTitle),
    sectionSubtitle: String(row.section_subtitle || ''),
    backgroundStyle: {
      type: (row.bg_type as 'color' | 'gradient' | 'image') || 'color',
      value: String(row.bg_value || '#11100f'),
    },
    whatsappNumber: String(row.whatsapp_number || '5492281311917'),
    isVisible: Number(row.is_visible) !== 0,
  };
}

function mapPhysicalPhoto(r: Record<string, any>): PhysicalPhotoItem {
  let attrs: CustomAttribute[] = [];
  try {
    const parsed = JSON.parse(String(r.custom_attributes_json || '[]'));
    if (Array.isArray(parsed)) attrs = parsed;
  } catch {
    attrs = [];
  }
  return {
    id: String(r.id),
    title: String(r.title),
    imageUrl: String(r.image_url),
    price: Number(r.price),
    currency: String(r.currency || 'ARS'),
    isActive: Number(r.is_active) !== 0,
    isSoldOut: Number(r.is_sold_out) !== 0,
    mercadoPagoUrl: r.mercado_pago_url ?? null,
    customAttributes: attrs,
    displayOrder: Number(r.display_order ?? 0),
    createdAt: r.created_at ? String(r.created_at) : undefined,
  };
}

export async function dbGetPhysicalPhotos(db: D1Database, includeHidden = false): Promise<PhysicalPhotoItem[]> {
  await ensureD1Ready(db);
  const sql = includeHidden
    ? 'SELECT * FROM physical_photos ORDER BY display_order ASC, created_at DESC'
    : 'SELECT * FROM physical_photos WHERE is_active = 1 ORDER BY display_order ASC, created_at DESC';
  const res = await db.prepare(sql).all<Record<string, any>>();
  return (res.results || []).map(mapPhysicalPhoto);
}

export async function dbGetPhysicalPhotoById(db: D1Database, id: string): Promise<PhysicalPhotoItem | null> {
  await ensureD1Ready(db);
  const row = await db.prepare('SELECT * FROM physical_photos WHERE id = ?').bind(id).first<Record<string, any>>();
  return row ? mapPhysicalPhoto(row) : null;
}

export async function dbGetContactMessages(db: D1Database): Promise<ContactMessage[]> {
  await ensureD1Ready(db);
  const res = await db.prepare('SELECT * FROM contact_messages ORDER BY created_at DESC').all<Record<string, any>>();
  return (res.results || []).map(r => ({
    id: Number(r.id),
    name: String(r.name),
    email: String(r.email),
    subject: r.subject ?? null,
    message: String(r.message),
    read: Number(r.is_read) !== 0,
    createdAt: r.created_at ? String(r.created_at) : undefined,
  }));
}

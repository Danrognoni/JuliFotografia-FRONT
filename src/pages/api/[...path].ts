import type { APIRoute } from 'astro';
import { BACKEND_ORIGIN } from '../../lib/config';

const PUBLIC_CACHEABLE_PREFIXES = [
  '/api/site-content',
  '/api/albums',
  '/api/physical-photos',
  '/api/physical-store/config',
];

function isPublicCacheableGet(method: string, pathname: string, hasAuth: boolean): boolean {
  if (method !== 'GET' || hasAuth) return false;
  if (pathname.includes('/admin')) return false;
  return PUBLIC_CACHEABLE_PREFIXES.some(p => pathname === p || pathname.startsWith(p + '/'));
}

async function proxyRequest(request: Request, url: URL, pathParam: string): Promise<Response> {
  // 1. Block path traversal or control characters
  if (!pathParam || pathParam.includes('..') || pathParam.includes('\\') || /[\x00-\x1f]/.test(pathParam)) {
    return new Response(JSON.stringify({ error: 'Solicitud inválida' }), {
      status: 400,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  const method = request.method.toUpperCase();
  const isMutation = method === 'POST' || method === 'PUT' || method === 'PATCH' || method === 'DELETE';
  const isWebhook = pathParam.startsWith('mercadopago/webhook');

  // 2. Edge CSRF Origin check on mutating requests (excluding payment webhooks)
  if (isMutation && !isWebhook) {
    const origin = request.headers.get('Origin');
    if (origin) {
      try {
        const originHost = new URL(origin).host;
        if (originHost !== url.host) {
          return new Response(JSON.stringify({ error: 'Origen no autorizado' }), {
            status: 403,
            headers: { 'Content-Type': 'application/json' },
          });
        }
      } catch {
        return new Response(JSON.stringify({ error: 'Origen inválido' }), {
          status: 403,
          headers: { 'Content-Type': 'application/json' },
        });
      }
    }
  }

  // 3. Edge Anti-Spam Honeypot on POST /api/contact (stops bots at Cloudflare Edge before touching origin)
  let bufferedBody: ArrayBuffer | null = null;
  if (method === 'POST' && pathParam === 'contact') {
    const ct = (request.headers.get('Content-Type') || '').toLowerCase();
    if (ct.includes('application/json')) {
      bufferedBody = await request.arrayBuffer();
      try {
        const parsed = JSON.parse(new TextDecoder().decode(bufferedBody));
        if (parsed && typeof parsed.website === 'string' && parsed.website.trim() !== '') {
          return new Response(
            JSON.stringify({ success: true, message: 'Mensaje enviado exitosamente', id: 0 }),
            { status: 200, headers: { 'Content-Type': 'application/json' } }
          );
        }
      } catch {
        // Let backend handle invalid JSON
      }
    }
  }

  // 4. Cloudflare Edge Cache check for public read endpoints
  const hasAuth = Boolean(request.headers.get('Authorization'));
  const cacheable = isPublicCacheableGet(method, url.pathname, hasAuth);
  const edgeCache = typeof caches !== 'undefined' ? (caches as any).default : null;
  const cacheKey = cacheable ? new Request(url.toString(), { method: 'GET' }) : null;

  if (cacheable && edgeCache && cacheKey) {
    const hit = await edgeCache.match(cacheKey);
    if (hit) {
      const cloned = new Response(hit.body, hit);
      cloned.headers.set('X-Edge-Cache', 'HIT');
      return cloned;
    }
  }

  // 5. Forward request cleanly to backend origin
  const targetUrl = `${BACKEND_ORIGIN}/api/${pathParam}${url.search}`;
  const fwdHeaders = new Headers();
  for (const [k, v] of request.headers.entries()) {
    const lower = k.toLowerCase();
    if (
      lower === 'host' ||
      lower === 'connection' ||
      lower === 'content-length' ||
      lower.startsWith('cf-')
    ) {
      continue;
    }
    fwdHeaders.set(k, v);
  }
  const clientIp = request.headers.get('CF-Connecting-IP');
  if (clientIp) {
    fwdHeaders.set('CF-Connecting-IP', clientIp);
    fwdHeaders.set('X-Forwarded-For', clientIp);
  }
  fwdHeaders.set('X-Forwarded-Proto', 'https');

  const init: RequestInit = {
    method,
    headers: fwdHeaders,
    redirect: 'manual',
  };

  if (method !== 'GET' && method !== 'HEAD') {
    init.body = bufferedBody !== null ? bufferedBody : request.body;
  }

  const upstream = await fetch(targetUrl, init);

  const respHeaders = new Headers(upstream.headers);
  respHeaders.delete('set-cookie');
  respHeaders.delete('access-control-allow-origin');
  respHeaders.delete('access-control-allow-credentials');
  respHeaders.set('X-Edge-Cache', cacheable ? 'MISS' : 'BYPASS');

  if (cacheable && upstream.ok) {
    respHeaders.set('Cache-Control', 'public, max-age=60, s-maxage=60, stale-while-revalidate=300');
  } else if (isMutation || hasAuth) {
    respHeaders.set('Cache-Control', 'no-store');
  }

  const response = new Response(upstream.body, {
    status: upstream.status,
    statusText: upstream.statusText,
    headers: respHeaders,
  });

  if (cacheable && upstream.ok && edgeCache && cacheKey) {
    try {
      await edgeCache.put(cacheKey, response.clone());
    } catch {
      // Ignore cache put errors in dev
    }
  }

  return response;
}

export const ALL: APIRoute = async ({ request, url, params }) => {
  return proxyRequest(request, url, params.path || '');
};

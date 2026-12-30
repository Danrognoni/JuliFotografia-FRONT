import { defineMiddleware } from 'astro:middleware';
import { BACKEND_ORIGIN } from './lib/config';

// Instant Edge WAF: block common automated vulnerability scanners before hitting SSR or origin
const BLOCKED_PATH_PATTERNS = [
  /\/\.(env|git|hg|svn|htaccess|htpasswd|aws|ssh)/i,
  /\/(wp-admin|wp-login|wp-content|wp-includes|xmlrpc\.php|phpmyadmin|pma|adminer|cgi-bin)/i,
  /\.(php|asp|aspx|jsp|cgi|sql|bak|old|orig|swp|dist|ini|log)$/i,
  /(\.\.|%2e%2e|%00|\/etc\/passwd|\/proc\/self)/i,
];

const BLOCKED_QUERY_PATTERNS = [
  /(union\s+select|information_schema|sleep\(\d+\)|benchmark\(|<script|javascript:)/i,
];

const CSP_DIRECTIVES = [
  "default-src 'self'",
  "script-src 'self' 'unsafe-inline'",
  "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
  "font-src 'self' https://fonts.gstatic.com data:",
  `img-src 'self' data: blob: https://res.cloudinary.com ${BACKEND_ORIGIN}`,
  "connect-src 'self'",
  "frame-ancestors 'none'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  'upgrade-insecure-requests',
].join('; ');

function applySecurityHeaders(headers: Headers): void {
  headers.set('Content-Security-Policy', CSP_DIRECTIVES);
  headers.set('Strict-Transport-Security', 'max-age=31536000; includeSubDomains; preload');
  headers.set('X-Frame-Options', 'DENY');
  headers.set('X-Content-Type-Options', 'nosniff');
  headers.set('Referrer-Policy', 'strict-origin-when-cross-origin');
  headers.set('Permissions-Policy', 'camera=(), microphone=(), geolocation=(), payment=(self)');
  headers.set('Cross-Origin-Opener-Policy', 'same-origin-allow-popups');
  headers.set('X-Permitted-Cross-Domain-Policies', 'none');
}

export const onRequest = defineMiddleware(async (context, next) => {
  const { pathname, search } = context.url;

  // 1. Edge Scanner / Exploit Blocker
  if (
    BLOCKED_PATH_PATTERNS.some(rx => rx.test(pathname)) ||
    (search && BLOCKED_QUERY_PATTERNS.some(rx => rx.test(decodeURIComponent(search))))
  ) {
    return new Response('Forbidden', {
      status: 403,
      headers: {
        'Content-Type': 'text/plain; charset=utf-8',
        'X-Content-Type-Options': 'nosniff',
        'Cache-Control': 'no-store',
      },
    });
  }

  // 2. Cloudflare Edge Cache for public SSR pages (GET / and GET /album/* without query params)
  const isCacheablePage =
    context.request.method === 'GET' &&
    !search &&
    (pathname === '/' || pathname.startsWith('/album/')) &&
    !context.request.headers.get('Authorization');

  const edgeCache = typeof caches !== 'undefined' ? (caches as any).default : null;
  const cacheKey = isCacheablePage ? new Request(context.url.toString(), { method: 'GET' }) : null;

  if (isCacheablePage && edgeCache && cacheKey) {
    const cached = await edgeCache.match(cacheKey);
    if (cached) {
      const hitResp = new Response(cached.body, cached);
      applySecurityHeaders(hitResp.headers);
      hitResp.headers.set('X-Edge-Cache', 'HIT');
      return hitResp;
    }
  }

  const response = await next();
  applySecurityHeaders(response.headers);

  if (isCacheablePage && response.status === 200 && edgeCache && cacheKey) {
    response.headers.set('Cache-Control', 'public, max-age=60, s-maxage=60, stale-while-revalidate=300');
    response.headers.set('X-Edge-Cache', 'MISS');
    try {
      await edgeCache.put(cacheKey, response.clone());
    } catch {
      // Ignore cache put errors in dev
    }
  }

  return response;
});

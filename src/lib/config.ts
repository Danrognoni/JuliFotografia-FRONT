export const BACKEND_ORIGIN = (
  import.meta.env.BACKEND_ORIGIN ||
  import.meta.env.PUBLIC_UPLOADS_URL ||
  'https://julietphotograph-back.onrender.com'
).replace(/\/+$/, '');

// Server-side Astro SSR fetches directly from backend origin
export const BACKEND_API_URL = `${BACKEND_ORIGIN}/api`;

// Browser calls go same-origin through our Cloudflare Edge Security Gateway (/api/*)
export const API_URL = import.meta.env.PUBLIC_API_URL || '/api';

export const UPLOADS_URL = BACKEND_ORIGIN;

export const ADMIN_EMAIL = (
  import.meta.env.PUBLIC_ADMIN_EMAIL || 'julietamarateo4@gmail.com'
).toLowerCase();

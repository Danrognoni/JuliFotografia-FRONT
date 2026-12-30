import { UPLOADS_URL } from './config';

const LEGACY_TEMPLATE_HEXES = new Set([
  '#dfe7fd', '#c6b4ee', '#edf3f8', '#faf9f6', '#faf6e8', '#fbf8ee',
  '#f5eedc', '#e1f2f2', '#d9f0ee', '#e4d5b7', '#e7dff7', '#e48bb9',
  '#fde2e4', '#6a994e', '#e9f0f6', '#edf2ec', '#faeee7', '#ffffff', '#fff',
]);

export function resolveEditorialBg(rawHex: string | null | undefined, curatedDefault: string): string {
  if (!rawHex || !rawHex.trim()) return curatedDefault;
  const normalized = rawHex.trim().toLowerCase();
  if (LEGACY_TEMPLATE_HEXES.has(normalized)) return curatedDefault;
  return rawHex.trim();
}

export function isLightColor(hex: string, threshold = 0.45): boolean {
  if (!hex) return false;
  let clean = hex.trim().replace(/^#/, '');
  if (clean.length === 3) {
    clean = clean.split('').map(c => c + c).join('');
  }
  if (clean.length !== 6) return false;
  const r = parseInt(clean.slice(0, 2), 16) / 255;
  const g = parseInt(clean.slice(2, 4), 16) / 255;
  const b = parseInt(clean.slice(4, 6), 16) / 255;
  const lin = (c: number) => (c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4));
  const lum = 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
  return lum > threshold;
}

export interface ContrastTheme {
  isLight: boolean;
  textPrimary: string;
  textSecondary: string;
  textMuted: string;
  borderColor: string;
  inputBorder: string;
  inputText: string;
}

export function getContrastTheme(hex: string): ContrastTheme {
  const light = isLightColor(hex);
  if (light) {
    return {
      isLight: true,
      textPrimary: '#1a1a1a',
      textSecondary: '#47423c',
      textMuted: '#6d665d',
      borderColor: 'rgba(18, 16, 14, 0.13)',
      inputBorder: 'rgba(18, 16, 14, 0.24)',
      inputText: '#1a1a1a',
    };
  }
  return {
    isLight: false,
    textPrimary: '#f5f5f5',
    textSecondary: '#c7bfb3',
    textMuted: '#8f877b',
    borderColor: 'rgba(242, 237, 228, 0.14)',
    inputBorder: 'rgba(242, 237, 228, 0.24)',
    inputText: '#f5f5f5',
  };
}

export const FALLBACK_PHOTO_URL =
  'https://res.cloudinary.com/xsfcv0a8/image/upload/v1789430075/albums/puups1bahn2mv50xtdht.jpg';

export function optimizePhotographyUrl(rawUrl: string | null | undefined, width?: number): string {
  if (!rawUrl || !rawUrl.trim()) {
    return optimizePhotographyUrl(FALLBACK_PHOTO_URL, width);
  }
  let url = rawUrl.trim();
  if (!url.startsWith('http://') && !url.startsWith('https://') && !url.startsWith('data:')) {
    const base = UPLOADS_URL.replace(/\/+$/, '');
    url = url.startsWith('/') ? `${base}${url}` : `${base}/${url}`;
  }

  if (url.includes('res.cloudinary.com') && url.includes('/image/upload/')) {
    const parts = url.split('/image/upload/');
    const tail = parts[1] || '';
    if (!tail.startsWith('f_auto') && !tail.startsWith('q_auto')) {
      const transform = width ? `f_auto,q_auto:good,w_${width},c_limit/` : 'f_auto,q_auto:good/';
      return `${parts[0]}/image/upload/${transform}${tail}`;
    }
  }
  return url;
}

export function buildSrcSet(rawUrl: string | null | undefined, widths = [640, 1024, 1600, 2200]): string {
  if (!rawUrl || !rawUrl.includes('res.cloudinary.com')) return '';
  return widths.map(w => `${optimizePhotographyUrl(rawUrl, w)} ${w}w`).join(', ');
}

export function formatPrice(amount: number, currency = 'ARS'): string {
  try {
    return new Intl.NumberFormat('es-AR', {
      style: 'currency',
      currency: currency || 'ARS',
      maximumFractionDigits: 0,
    }).format(amount || 0);
  } catch {
    return `$${Math.round(amount || 0).toLocaleString('es-AR')} ${currency}`;
  }
}

export function sanitizeWhatsAppDigits(raw: string | null | undefined, fallback = '5492281311917'): string {
  const digits = (raw || '').replace(/\D/g, '');
  return digits || fallback;
}

export const SERIF_FONTS = new Set([
  'Playfair Display',
  'Cinzel',
  'Cormorant Garamond',
  'Lora',
  'Bodoni Moda',
  'DM Serif Display',
  'Prata',
  'Abril Fatface',
  'Cinzel Decorative',
  'Italiana',
]);

export const CORE_PRELOADED_FONTS = new Set([
  'Cormorant Garamond',
  'Playfair Display',
  'Plus Jakarta Sans',
  'JetBrains Mono',
]);

export function resolveFontFamily(fontName?: string, forceExplicit = false): { name: string; stack: string } {
  let clean = (fontName || 'Cormorant Garamond').trim();
  if (!forceExplicit && clean === 'Cinzel') {
    clean = 'Cormorant Garamond';
  }
  const fallback = SERIF_FONTS.has(clean)
    ? `'Playfair Display', Georgia, serif`
    : `'Plus Jakarta Sans', system-ui, -apple-system, sans-serif`;
  return { name: clean, stack: `'${clean}', ${fallback}` };
}

export function applyGlobalFontToDOM(fontName?: string, forceExplicit = false): void {
  if (typeof document === 'undefined') return;
  const { name, stack } = resolveFontFamily(fontName, forceExplicit);
  if (!CORE_PRELOADED_FONTS.has(name)) {
    const id = `gf-dynamic-${name.toLowerCase().replace(/\s+/g, '-')}`;
    if (!document.getElementById(id)) {
      const link = document.createElement('link');
      link.id = id;
      link.rel = 'stylesheet';
      link.href = `https://fonts.googleapis.com/css2?family=${encodeURIComponent(name).replace(/%20/g, '+')}:ital,wght@0,400;0,600;0,700;1,400&display=swap`;
      document.head.appendChild(link);
    }
  }
  const root = document.documentElement;
  root.style.setProperty('--font-heading', stack);
  root.style.setProperty('--font-primary', stack);
  root.style.setProperty('--font-display', stack);
  root.style.setProperty('--font-editorial', stack);
}

import { UPLOADS_URL } from './config';

const LEGACY_TEMPLATE_HEXES = new Set([
  '#dfe7fd', '#c6b4ee', '#edf3f8', '#faf9f6', '#faf6e8', '#fbf8ee',
  '#f5eedc', '#e1f2f2', '#d9f0ee', '#e4d5b7', '#e7dff7', '#e48bb9',
  '#fde2e4', '#6a994e', '#e9f0f6', '#edf2ec', '#faeee7', '#ffffff', '#fff',
  '#f2ede4', '#faf7f2', '#0b0a09', '#11100f', '#0e0d0c',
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
  accent: string;
  accentHover: string;
  surfaceTonal: string;
  surfaceTonalHover: string;
  borderColor: string;
  inputBg: string;
  inputBorder: string;
  inputText: string;
}

export function getContrastTheme(hex: string): ContrastTheme {
  const light = isLightColor(hex);
  if (light) {
    return {
      isLight: true,
      textPrimary: '#141514',
      textSecondary: '#3f423e',
      textMuted: '#5b5e59',
      accent: '#875b30',
      accentHover: '#6f4822',
      surfaceTonal: 'rgba(20, 21, 20, 0.055)',
      surfaceTonalHover: 'rgba(20, 21, 20, 0.10)',
      borderColor: 'rgba(20, 21, 20, 0.12)',
      inputBg: 'rgba(20, 21, 20, 0.045)',
      inputBorder: 'rgba(20, 21, 20, 0.20)',
      inputText: '#141514',
    };
  }
  return {
    isLight: false,
    textPrimary: '#f3f1eb',
    textSecondary: '#c4c1b8',
    textMuted: '#99968d',
    accent: '#cc9b6a',
    accentHover: '#ddb284',
    surfaceTonal: 'rgba(243, 241, 235, 0.07)',
    surfaceTonalHover: 'rgba(243, 241, 235, 0.13)',
    borderColor: 'rgba(243, 241, 235, 0.13)',
    inputBg: 'rgba(243, 241, 235, 0.055)',
    inputBorder: 'rgba(243, 241, 235, 0.22)',
    inputText: '#f3f1eb',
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
  'Baskervville',
  'Libre Caslon Display',
  'Bodoni Moda',
  'Gilda Display',
  'Prata',
  'Italiana',
  'Cinzel',
  'Playfair Display',
  'Cormorant Garamond',
  'Lora',
  'DM Serif Display',
  'Abril Fatface',
  'Cinzel Decorative',
]);

export const CORE_PRELOADED_FONTS = new Set([
  'Baskervville',
  'Hanken Grotesk',
]);

export function resolveFontFamily(fontName?: string, forceExplicit = false): { name: string; stack: string } {
  let clean = (fontName || 'Baskervville').trim();
  if (!forceExplicit && (clean === 'Cinzel' || clean === 'Cormorant Garamond' || clean === 'Playfair Display')) {
    clean = 'Baskervville';
  }
  const fallback = SERIF_FONTS.has(clean)
    ? `Georgia, 'Times New Roman', serif`
    : `'Hanken Grotesk', system-ui, -apple-system, sans-serif`;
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

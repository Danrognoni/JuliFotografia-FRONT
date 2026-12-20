/**
 * Utility functions for color parsing, WCAG 2.1 relative luminance,
 * editorial palette resolution, and intelligent contrast calculations.
 */

export interface ContrastTheme {
  isLight: boolean;
  textPrimary: string;
  textSecondary: string;
  textMuted: string;
  borderColor: string;
  cardBg: string;
  cardBorder: string;
  cardText: string;
  inputBg: string;
  inputBorder: string;
  inputText: string;
  badgeBg: string;
  badgeText: string;
  pillBg: string;
  pillText: string;
  pillHover: string;
}

/**
 * Legacy template pastel/default hexes automatically upgraded into the
 * curated Atelier Editorial palette while still honoring conscious custom choices.
 */
const LEGACY_TEMPLATE_HEXES = new Set([
  '#dfe7fd',
  '#c6b4ee',
  '#edf3f8',
  '#faf9f6',
  '#faf6e8',
  '#fbf8ee',
  '#f5eedc',
  '#e1f2f2',
  '#d9f0ee',
  '#e4d5b7',
  '#e7dff7',
  '#e48bb9',
  '#fde2e4',
  '#6a994e',
  '#e9f0f6',
  '#edf2ec',
  '#faeee7',
  '#ffffff',
  '#fff'
]);

export function resolveEditorialBg(rawHex: string | undefined | null, curatedDefault: string): string {
  if (!rawHex) return curatedDefault;
  const normalized = rawHex.trim().toLowerCase();
  if (LEGACY_TEMPLATE_HEXES.has(normalized)) {
    return curatedDefault;
  }
  return rawHex;
}

/**
 * Optimizes Cloudinary delivery URLs with automatic modern format (AVIF/WebP),
 * smart perceptual quality, and exact responsive width without modifying originals.
 */
export function optimizePhotographyUrl(url: string | undefined | null, width?: number): string {
  if (!url) return '';
  if (!url.includes('res.cloudinary.com') || !url.includes('/image/upload/')) {
    return url;
  }
  const [prefix, rest] = url.split('/image/upload/');
  if (!rest) return url;
  // Avoid double-injecting transformations
  if (rest.startsWith('f_auto') || rest.startsWith('q_auto')) {
    return url;
  }
  const transforms = width ? `f_auto,q_auto:good,w_${width},c_limit` : 'f_auto,q_auto:good';
  return `${prefix}/image/upload/${transforms}/${rest}`;
}

/**
 * Parses a HEX string into [R, G, B] values in the 0..255 range.
 * Supports 3-digit (#fff), 4-digit (#ffff), 6-digit (#ffffff), and 8-digit (#ffffffff) hexes.
 */
export function hexToRgb(hex?: string): [number, number, number] {
  if (!hex) return [255, 255, 255];
  let clean = hex.trim().replace(/^#/, '');

  if (clean.length === 3) {
    clean = clean.split('').map(c => c + c).join('');
  } else if (clean.length === 4) {
    clean = clean.slice(0, 3).split('').map(c => c + c).join('');
  } else if (clean.length === 8) {
    clean = clean.slice(0, 6);
  }

  if (clean.length !== 6) {
    return [255, 255, 255];
  }

  const num = parseInt(clean, 16);
  if (isNaN(num)) return [255, 255, 255];

  const r = (num >> 16) & 255;
  const g = (num >> 8) & 255;
  const b = num & 255;

  return [r, g, b];
}

/**
 * Calculates WCAG 2.1 Relative Luminance (L) from a hex color string.
 */
export function getRelativeLuminance(hex?: string): number {
  const [r, g, b] = hexToRgb(hex);

  const rSrgb = r / 255;
  const gSrgb = g / 255;
  const bSrgb = b / 255;

  const rLin = rSrgb <= 0.04045 ? rSrgb / 12.92 : Math.pow((rSrgb + 0.055) / 1.055, 2.4);
  const gLin = gSrgb <= 0.04045 ? gSrgb / 12.92 : Math.pow((gSrgb + 0.055) / 1.055, 2.4);
  const bLin = bSrgb <= 0.04045 ? bSrgb / 12.92 : Math.pow((bSrgb + 0.055) / 1.055, 2.4);

  return 0.2126 * rLin + 0.7152 * gLin + 0.0722 * bLin;
}

/**
 * Checks if a color is light using the WCAG relative luminance standard.
 */
export function isLightColor(hex?: string, threshold = 0.45): boolean {
  if (!hex) return true;
  return getRelativeLuminance(hex) > threshold;
}

/**
 * Returns editorial adaptive contrast tokens based on background luminance.
 */
export function getContrastTheme(hex?: string): ContrastTheme {
  const isLight = isLightColor(hex);

  if (isLight) {
    return {
      isLight: true,
      textPrimary: '#1a1a1a',
      textSecondary: '#47423c',
      textMuted: '#6d665d',
      borderColor: 'rgba(18, 16, 14, 0.13)',
      cardBg: 'rgba(255, 255, 255, 0.85)',
      cardBorder: 'rgba(18, 16, 14, 0.12)',
      cardText: '#1a1a1a',
      inputBg: 'transparent',
      inputBorder: 'rgba(18, 16, 14, 0.24)',
      inputText: '#1a1a1a',
      badgeBg: 'rgba(18, 16, 14, 0.05)',
      badgeText: '#26221e',
      pillBg: 'rgba(18, 16, 14, 0.05)',
      pillText: '#1a1a1a',
      pillHover: 'rgba(18, 16, 14, 0.12)'
    };
  } else {
    return {
      isLight: false,
      textPrimary: '#f5f5f5',
      textSecondary: '#c7bfb3',
      textMuted: '#8f877b',
      borderColor: 'rgba(242, 237, 228, 0.14)',
      cardBg: 'rgba(24, 24, 27, 0.78)',
      cardBorder: 'rgba(242, 237, 228, 0.12)',
      cardText: '#f5f5f5',
      inputBg: 'transparent',
      inputBorder: 'rgba(242, 237, 228, 0.24)',
      inputText: '#f5f5f5',
      badgeBg: 'rgba(242, 237, 228, 0.08)',
      badgeText: '#f5f5f5',
      pillBg: 'rgba(242, 237, 228, 0.08)',
      pillText: '#f5f5f5',
      pillHover: 'rgba(242, 237, 228, 0.16)'
    };
  }
}

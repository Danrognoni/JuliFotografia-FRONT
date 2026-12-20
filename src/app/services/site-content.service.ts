import { Injectable, signal, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, tap, catchError, of } from 'rxjs';
import { environment } from '../../environments/environment';
import { SiteContent } from '../models/site-content.model';
import { optimizePhotographyUrl } from '../utils/color-contrast.util';

const CACHE_KEY = 'site_content_cache';

function getSafeStorage(): Storage | null {
  try {
    if (
      typeof window !== 'undefined' &&
      typeof window.localStorage !== 'undefined' &&
      typeof window.localStorage.getItem === 'function'
    ) {
      return window.localStorage;
    }
  } catch {
    return null;
  }
  return null;
}

const defaultSiteContent: SiteContent = {
  brandName: 'Julieta Marateo',
  brandTagline: 'Fotógrafa',
  heroTitle: 'Naturaleza sin filtro',
  heroSubtitle: 'Registros vívidos',
  heroButtonText: 'Explorar proyectos',
  heroBgUrl: 'https://res.cloudinary.com/xsfcv0a8/image/upload/v1788912387/site/hgfjbhijsam2hf78i3bb.jpg',

  menuHome: 'Inicio',
  menuPortfolio: 'Portfolio',
  menuAbout: 'Sobre mí',
  menuContact: 'Contacto',

  vignettesKicker: 'Vignettes from the edge',
  vignettesTitle: 'A curated selection of recent expeditions and untold stories',
  vignettesLabel1: "Tokyo's Neon Pulse",
  vignettesImage1: 'https://res.cloudinary.com/xsfcv0a8/image/upload/v1788912387/site/hgfjbhijsam2hf78i3bb.jpg',
  vignettesImage2: 'https://res.cloudinary.com/xsfcv0a8/image/upload/v1788656197/site/lobtvkppkun6meckqaxn.jpg',

  storyKickerLeft: 'Detrás',
  storyKickerRight: 'del lente',
  storyButtonText: 'Sobre mí',
  storyBgUrl: 'https://res.cloudinary.com/xsfcv0a8/image/upload/v1788656197/site/lobtvkppkun6meckqaxn.jpg',
  storyPortraitUrl: 'https://res.cloudinary.com/xsfcv0a8/image/upload/v1788656154/site/lvocwcaiykaddo0byyjj.jpg',

  aboutTitle: 'Julieta Marateo',
  aboutSubtitle: 'Técnica en fotografía',
  aboutBio: 'Trabajo como fotógrafa independiente y, como tal, me encargo por completo de la preproducción, el registro fotográfico y la postproducción del material.',
  aboutQuote: 'Soy una aficionada al arte y me interesa explorar distintos recursos estéticos y técnicos, aportando dinamismo y una mirada diferente a cada uno de mis proyectos.',
  aboutImageUrl: 'https://res.cloudinary.com/xsfcv0a8/image/upload/v1788737011/site/ah992tuac0awzfyo7db5.jpg',

  contactTitle: '¡Contactate conmigo!',
  contactSubtitle: '¡Si tenés una idea en mente, no dudes en comunicarte conmigo! Estoy a tu disposición para crear un proyecto junta/os.',
  contactEmail: 'julietamarateo4@gmail.com',
  contactPhone: '+54 2281 311917',
  contactLocation: 'Mar del Plata, Argentina.',
  instagramHandle: '@julietamph_',
  whatsappNumber: '+54 2281 311917',

  footerText: 'Registros fotográficos, dirección estética y ediciones físicas Fine Art desde Mar del Plata.',
  copyrightText: '© 2026 Julieta Marateo. Todos los derechos reservados.',
  portfolioTitle: 'Portfolio fotográfico',
  portfolioBgColor: '#f2ede4',
  globalFont: 'Cormorant Garamond',
  sobreMiBgColor: '#faf7f2',
  faqBgColor: '#f2ede4',
  contactoBgColor: '#0b0a09',
  isFaqVisible: true,
  isSobreMiVisible: true,
  isContactoVisible: true,
};

const CORE_PRELOADED_FONTS = new Set([
  'Cormorant Garamond',
  'Playfair Display',
  'Plus Jakarta Sans',
  'JetBrains Mono'
]);

@Injectable({
  providedIn: 'root'
})
export class SiteContentService {
  private readonly http = inject(HttpClient);

  readonly content = signal<SiteContent>(this.getInitialContent());
  readonly loading = signal<boolean>(false);

  constructor() {
    this.applyGlobalFont(this.content().globalFont);
  }

  private getInitialContent(): SiteContent {
    let result = defaultSiteContent;
    const storage = getSafeStorage();
    if (storage) {
      try {
        const raw = storage.getItem(CACHE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw);
          result = { ...defaultSiteContent, ...parsed };
        }
      } catch (e) {
        console.warn('[SiteContentService] Error leyendo caché local:', e);
      }
    }
    return result;
  }

  private ensureFontLoaded(fontName: string): void {
    if (typeof document === 'undefined' || CORE_PRELOADED_FONTS.has(fontName)) return;
    const id = `gf-dynamic-${fontName.toLowerCase().replace(/\s+/g, '-')}`;
    if (document.getElementById(id)) return;
    const link = document.createElement('link');
    link.id = id;
    link.rel = 'stylesheet';
    link.href = `https://fonts.googleapis.com/css2?family=${encodeURIComponent(fontName).replace(/%20/g, '+')}:ital,wght@0,400;0,600;0,700;1,400&display=swap`;
    document.head.appendChild(link);
  }

  /**
   * Applies editorial display typography. Upgrades legacy all-caps 'Cinzel'
   * default to high-contrast editorial 'Cormorant Garamond' unless explicitly changed via modal.
   */
  applyGlobalFont(fontName?: string, forceExplicit = false): void {
    if (typeof document === 'undefined') return;
    let font = fontName || this.content().globalFont || 'Cormorant Garamond';
    if (!forceExplicit && font === 'Cinzel') {
      font = 'Cormorant Garamond';
    }

    this.ensureFontLoaded(font);

    const serifFonts = [
      'Playfair Display', 'Cinzel', 'Cormorant Garamond', 'Lora', 'Bodoni Moda',
      'DM Serif Display', 'Prata', 'Abril Fatface', 'Cinzel Decorative', 'Italiana'
    ];
    const fallback = serifFonts.includes(font)
      ? "'Playfair Display', Georgia, serif"
      : "'Plus Jakarta Sans', system-ui, -apple-system, sans-serif";
    const fullFamily = `'${font}', ${fallback}`;

    document.documentElement.style.setProperty('--font-heading', fullFamily);
    document.documentElement.style.setProperty('--font-primary', fullFamily);
    document.documentElement.style.setProperty('--font-display', fullFamily);
    document.documentElement.style.setProperty('--font-editorial', fullFamily);
  }

  loadContent(): Observable<SiteContent> {
    return this.http.get<SiteContent>(`${environment.apiUrl}/site-content`).pipe(
      tap(data => {
        if (data) {
          const merged = { ...defaultSiteContent, ...data };
          this.content.set(merged);
          this.saveToCache(merged);
          this.applyGlobalFont(merged.globalFont);
        }
        this.loading.set(false);
      }),
      catchError(err => {
        console.warn('[SiteContentService] Servidor en espera o demorado (cold start). Usando contenido local persistido.', err);
        this.loading.set(false);
        this.applyGlobalFont(this.content().globalFont);
        return of(this.content());
      })
    );
  }

  updateContent(dto: Partial<SiteContent>): Observable<SiteContent> {
    const updated = { ...this.content(), ...dto };
    return this.http.put<SiteContent>(`${environment.apiUrl}/site-content`, updated).pipe(
      tap(saved => {
        const merged = { ...defaultSiteContent, ...saved };
        this.content.set(merged);
        this.saveToCache(merged);
        this.applyGlobalFont(merged.globalFont, !!dto.globalFont);
      })
    );
  }

  uploadImage(file: File, field: string): Observable<{ url: string; field: string }> {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('field', field);

    return this.http.post<{ url: string; field: string }>(
      `${environment.apiUrl}/site-content/upload`,
      formData
    ).pipe(
      tap(res => {
        if (res && res.url) {
          this.loadContent().subscribe();
        }
      })
    );
  }

  private saveToCache(content: SiteContent): void {
    const storage = getSafeStorage();
    if (storage) {
      try {
        storage.setItem(CACHE_KEY, JSON.stringify(content));
      } catch (e) {
        console.warn('[SiteContentService] Error guardando en localStorage:', e);
      }
    }
  }

  getImageUrl(url?: string, width?: number): string {
    if (!url) return '';
    if (url.startsWith('http://') || url.startsWith('https://')) {
      return optimizePhotographyUrl(url, width);
    }
    return `${environment.uploadsUrl}${url.startsWith('/') ? '' : '/'}${url}`;
  }
}

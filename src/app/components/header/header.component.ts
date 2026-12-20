import { Component, EventEmitter, Output, inject, signal, computed, HostListener, PLATFORM_ID, OnDestroy } from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { Router } from '@angular/router';
import { SiteContentService } from '../../services/site-content.service';
import { PhysicalStoreService } from '../../services/physical-store.service';
import { AlbumService } from '../../services/album.service';
import { AuthService } from '../../services/auth.service';
import { ToastService } from '../../services/toast.service';
import { MotionService } from '../../services/motion.service';
import { isLightColor, resolveEditorialBg } from '../../utils/color-contrast.util';

interface EditorialNavItem {
  id: string;
  index: string;
  label: string;
  subtitle: string;
  previewUrl: string;
  visible: boolean;
  isHiddenDraft?: boolean;
}

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [CommonModule],
  template: `
    <header
      class="fixed left-0 right-0 transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]"
      [ngClass]="[
        authService.isAdmin() ? 'top-0 md:top-[38px]' : 'top-0',
        mobileMenuOpen() ? 'z-[100]' : 'z-50',
        !isScrolled() && !mobileMenuOpen() ? 'bg-transparent text-[#f2ede4] py-5 sm:py-7 border-b border-transparent' : '',
        (isScrolled() && !mobileMenuOpen()) && activeSectionIsLight() ? 'bg-[#f2ede4]/92 text-[#12100e] backdrop-blur-md border-b border-[#12100e]/10 py-3' : '',
        (isScrolled() && !mobileMenuOpen()) && !activeSectionIsLight() ? 'bg-[#0b0a09]/90 text-[#f2ede4] backdrop-blur-md border-b border-[#f2ede4]/10 py-3' : '',
        mobileMenuOpen() ? 'bg-transparent text-[#f2ede4] py-5 border-b border-transparent' : ''
      ]"
    >
      <!-- Hairline scroll progress track -->
      @if (isScrolled() && !mobileMenuOpen()) {
        <div
          class="absolute bottom-0 left-0 h-[1px] bg-[#c87d4b] transition-[width] duration-150 ease-out pointer-events-none"
          [style.width.%]="motionService.scrollProgress() * 100"
          aria-hidden="true"
        ></div>
      }

      <div class="max-w-[1480px] mx-auto px-5 sm:px-8 lg:px-12 flex items-center justify-between gap-6">
        <!-- Brand Identity: Editorial Wordmark (No Box) -->
        <div class="flex items-center gap-3">
          <a
            href="#home"
            (click)="navigateTo('home', $event)"
            class="group inline-flex items-baseline gap-2.5 sm:gap-3.5 py-1 transition-opacity duration-300 hover:opacity-80 cursor-pointer"
          >
            <span class="font-display text-lg sm:text-[1.35rem] tracking-[0.04em] font-normal leading-none whitespace-nowrap">
              {{ siteContentService.content().brandName || 'Julieta Marateo' }}
            </span>
            <span class="hidden xl:inline-block w-4 h-[1px] bg-current opacity-35 self-center"></span>
            <span class="hidden xl:inline-block font-mono-meta opacity-70 text-[10px] whitespace-nowrap">
              {{ siteContentService.content().brandTagline || 'Fotógrafa' }}
            </span>
          </a>

          @if (authService.isAdmin()) {
            <button
              type="button"
              (click)="editHeader.emit()"
              class="hidden md:inline-flex items-center justify-center w-8 h-8 rounded-full border border-current/20 hover:bg-[#c87d4b] hover:text-[#0b0a09] hover:border-[#c87d4b] transition cursor-pointer"
              title="Editar Identidad de Marca y Menú de Navegación"
              aria-label="Editar cabecera"
            >
              <svg class="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.8" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
              </svg>
            </button>
          }
        </div>

        <!-- Desktop Editorial Navigation (Clean, Unboxed, Hidden while Fullscreen Menu is open) -->
        @if (!mobileMenuOpen()) {
          <nav class="hidden lg:flex items-center gap-5 xl:gap-8" aria-label="Navegación principal">
            @for (item of visibleNavItems(); track item.id) {
              <a
                [href]="'#' + item.id"
                (click)="navigateTo(item.id, $event)"
                class="editorial-link whitespace-nowrap text-[11px] font-medium uppercase tracking-[0.14em] py-1.5 transition-opacity duration-300 cursor-pointer"
                [ngClass]="activeSectionId() === item.id ? 'opacity-100' : 'opacity-70 hover:opacity-100'"
              >
                <span class="font-mono text-[9px] opacity-50">{{ item.index }}</span>
                <span>{{ item.label }}</span>
                @if (item.isHiddenDraft) {
                  <span class="px-1.5 py-0.5 text-[9px] font-mono bg-amber-500/20 text-amber-400 border border-amber-500/30">Oculto</span>
                }
              </a>
            }
          </nav>
        }

        <!-- Right Utility Cluster: Index Overlay Trigger + Subtle Admin Access -->
        <div class="flex items-center gap-2 sm:gap-4">
          <!-- Subtle Admin Lock (Desktop) -->
          <button
            type="button"
            (click)="toggleLogin.emit()"
            class="hidden lg:inline-flex items-center justify-center w-9 h-9 rounded-full opacity-55 hover:opacity-100 transition cursor-pointer"
            [title]="authService.isAdmin() ? 'Panel Admin Activo' : 'Acceso Administrador'"
            aria-label="Acceso Administrador"
          >
            @if (authService.isAdmin()) {
              <span class="w-2 h-2 rounded-full bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.8)]"></span>
            } @else {
              <svg class="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.6" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
              </svg>
            }
          </button>

          <!-- Fullscreen Editorial Menu Trigger (Desktop Index + Mobile Primary Menu) -->
          <button
            type="button"
            (click)="toggleMobileMenu($event)"
            class="touch-target-48 relative inline-flex items-center gap-3 px-2 sm:px-3 py-2 cursor-pointer select-none group"
            [attr.aria-expanded]="mobileMenuOpen()"
            aria-controls="mobile-navigation-drawer"
            [attr.aria-label]="mobileMenuOpen() ? 'Cerrar menú' : 'Abrir menú de navegación'"
          >
            <span class="font-mono-meta text-[10px] tracking-[0.2em] transition-opacity">
              {{ mobileMenuOpen() ? 'Cerrar' : 'Menú' }}
            </span>
            <span class="w-6 h-4 flex flex-col justify-center items-end gap-[5px] relative">
              <span
                class="h-[1.5px] bg-current transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]"
                [ngClass]="mobileMenuOpen() ? 'w-6 rotate-45 translate-y-[3.25px]' : 'w-6 group-hover:w-5'"
              ></span>
              <span
                class="h-[1.5px] bg-current transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]"
                [ngClass]="mobileMenuOpen() ? 'w-6 -rotate-45 -translate-y-[3.25px]' : 'w-4 group-hover:w-6'"
              ></span>
            </span>

            @if (authService.isAdmin() && !mobileMenuOpen()) {
              <span class="lg:hidden absolute top-1.5 right-1 flex h-2 w-2">
                <span class="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                <span class="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
              </span>
            }
          </button>
        </div>
      </div>
    </header>

    <!-- FULLSCREEN EDITORIAL CURTAIN MENU OVERLAY -->
    <aside
      id="mobile-navigation-drawer"
      role="dialog"
      aria-modal="true"
      aria-label="Menú editorial de navegación"
      class="fixed inset-0 z-[95] bg-[#0b0a09] text-[#f2ede4] flex flex-col transition-all duration-700 ease-[cubic-bezier(0.77,0,0.175,1)]"
      [ngClass]="mobileMenuOpen() ? 'opacity-100 visible pointer-events-auto' : 'opacity-0 invisible pointer-events-none'"
      [style.clipPath]="mobileMenuOpen() ? 'inset(0% 0% 0% 0%)' : 'inset(0% 0% 100% 0%)'"
    >
      <!-- Ambient top spacing under header -->
      <div class="flex-1 overflow-y-auto pt-24 sm:pt-28 pb-10 px-6 sm:px-10 lg:px-16 max-w-[1480px] w-full mx-auto grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
        <!-- Left: Monumental Numbered Chapter Links -->
        <div class="lg:col-span-7 flex flex-col justify-between">
          <div>
            <p class="font-mono-meta text-[#c87d4b] mb-6 sm:mb-8">
              Índice de Exposición · {{ visibleNavItems().length }} Capítulos
            </p>
            <nav class="divide-y divide-[#f2ede4]/10 border-y border-[#f2ede4]/10" aria-label="Capítulos del portfolio">
              @for (item of visibleNavItems(); track item.id; let i = $index) {
                <a
                  [href]="'#' + item.id"
                  (click)="navigateTo(item.id, $event)"
                  (mouseenter)="hoveredNavId.set(item.id)"
                  (focus)="hoveredNavId.set(item.id)"
                  class="group flex items-baseline justify-between gap-4 py-4 sm:py-5 min-h-[54px] transition-all duration-300 cursor-pointer"
                >
                  <div class="flex items-baseline gap-4 sm:gap-6 min-w-0">
                    <span class="font-mono text-[11px] text-[#c87d4b]/80 group-hover:text-[#c87d4b] transition-colors shrink-0">
                      {{ item.index }}
                    </span>
                    <span
                      class="font-display text-3xl sm:text-5xl lg:text-[3.5rem] leading-[1.04] font-light tracking-[-0.02em] transition-all duration-500 group-hover:translate-x-3 group-hover:italic"
                      [ngClass]="activeSectionId() === item.id ? 'text-[#f2ede4] italic' : 'text-[#f2ede4]/75 group-hover:text-[#f2ede4]'"
                    >
                      {{ item.label }}
                    </span>
                  </div>
                  <div class="flex items-center gap-3 shrink-0">
                    <span class="hidden sm:inline font-mono text-[10px] tracking-[0.14em] uppercase text-[#8f877b] group-hover:text-[#f2ede4]/75 transition-colors">
                      {{ item.subtitle }}
                    </span>
                    <span class="text-lg opacity-40 group-hover:opacity-100 group-hover:translate-x-1 transition-all">↗</span>
                  </div>
                </a>
              }
            </nav>
          </div>

          <!-- Studio Contact & Admin Tools -->
          <div class="mt-8 pt-6 flex flex-col sm:flex-row sm:items-end justify-between gap-6">
            <div class="space-y-1.5">
              <p class="font-mono-meta text-[#8f877b]">Estudio</p>
              <p class="text-sm text-[#f2ede4]/85">{{ siteContentService.content().contactLocation || 'Mar del Plata, Argentina.' }}</p>
              <div class="flex flex-wrap items-center gap-5 pt-1 text-xs text-[#c7bfb3]">
                <a [href]="'mailto:' + siteContentService.content().contactEmail" class="editorial-link hover:text-[#f2ede4]">
                  {{ siteContentService.content().contactEmail || 'julietamarateo4@gmail.com' }}
                </a>
                @if (siteContentService.content().instagramHandle) {
                  <a
                    [href]="'https://instagram.com/' + cleanHandle(siteContentService.content().instagramHandle)"
                    target="_blank"
                    rel="noopener noreferrer"
                    class="editorial-link hover:text-[#f2ede4]"
                  >
                    {{ siteContentService.content().instagramHandle }} ↗
                  </a>
                }
              </div>
            </div>

            <!-- Admin Access / Quick CMS Controls inside Menu -->
            @if (authService.isAdmin()) {
              <div class="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  (click)="openUploadPhoto.emit(); closeMobileMenu()"
                  class="min-h-[44px] px-4 py-2 bg-[#f2ede4] text-[#0b0a09] text-[11px] font-semibold uppercase tracking-[0.14em] hover:bg-[#c87d4b] transition cursor-pointer"
                >
                  + Subir Foto
                </button>
                <button
                  type="button"
                  (click)="openTypographyModal.emit(); closeMobileMenu()"
                  class="min-h-[44px] px-3.5 py-2 border border-[#f2ede4]/25 text-[11px] uppercase tracking-[0.14em] hover:border-[#c87d4b] hover:text-[#c87d4b] transition cursor-pointer"
                >
                  Tipografías
                </button>
                <button
                  type="button"
                  (click)="openInbox.emit(); closeMobileMenu()"
                  class="min-h-[44px] px-3.5 py-2 border border-[#f2ede4]/25 text-[11px] uppercase tracking-[0.14em] hover:border-[#c87d4b] transition cursor-pointer"
                >
                  Mensajes
                </button>
                <button
                  type="button"
                  (click)="editHeader.emit(); closeMobileMenu()"
                  class="min-h-[44px] px-3.5 py-2 border border-[#f2ede4]/25 text-[11px] uppercase tracking-[0.14em] hover:border-[#c87d4b] transition cursor-pointer"
                >
                  Editar Menú
                </button>
                <button
                  type="button"
                  (click)="logout()"
                  class="min-h-[44px] px-3.5 py-2 border border-rose-500/40 text-rose-300 text-[11px] uppercase tracking-[0.14em] hover:bg-rose-500/15 transition cursor-pointer"
                >
                  Cerrar sesión
                </button>
              </div>
            } @else {
              <button
                type="button"
                (click)="toggleLogin.emit(); closeMobileMenu()"
                class="self-start sm:self-end min-h-[44px] font-mono-meta text-[#8f877b] hover:text-[#f2ede4] transition cursor-pointer"
              >
                Acceso Estudio →
              </button>
            }
          </div>
        </div>

        <!-- Right: Live Photographic Preview Frame (Desktop) -->
        <div class="hidden lg:flex lg:col-span-5 flex-col justify-between pl-6 border-l border-[#f2ede4]/10">
          <div class="flex items-center justify-between font-mono-meta text-[#8f877b]">
            <span>Vista Previa</span>
            <span>{{ activePreviewItem().index }} / 0{{ visibleNavItems().length }}</span>
          </div>

          <div class="my-auto py-6">
            <div class="relative w-full aspect-[4/5] max-h-[56vh] overflow-hidden bg-[#141210]">
              <img
                [src]="activePreviewItem().previewUrl"
                [alt]="activePreviewItem().label"
                class="w-full h-full object-cover transition-all duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] scale-[1.02]"
              />
              <div
                class="absolute inset-0 pointer-events-none"
                style="background: linear-gradient(to top, rgba(11,10,9,0.9) 0%, rgba(11,10,9,0.42) 38%, rgba(11,10,9,0) 70%);"
              ></div>
              <div class="absolute bottom-5 left-5 right-5 flex items-end justify-between">
                <div>
                  <span class="font-mono-meta text-[#c87d4b] block mb-1">{{ activePreviewItem().subtitle }}</span>
                  <span class="font-display text-2xl italic text-[#f2ede4]">{{ activePreviewItem().label }}</span>
                </div>
              </div>
            </div>
          </div>

          <div class="flex items-center justify-between font-mono text-[10px] tracking-[0.15em] uppercase text-[#8f877b]">
            <span>38°00'S · 57°33'W</span>
            <span>Mar del Plata · AR</span>
          </div>
        </div>
      </div>
    </aside>
  `
})
export class HeaderComponent implements OnDestroy {
  @Output() toggleLogin = new EventEmitter<void>();
  @Output() editHeader = new EventEmitter<void>();
  @Output() openInbox = new EventEmitter<void>();
  @Output() openUploadPhoto = new EventEmitter<void>();
  @Output() openTypographyModal = new EventEmitter<void>();

  readonly siteContentService = inject(SiteContentService);
  readonly physicalStoreService = inject(PhysicalStoreService);
  readonly albumService = inject(AlbumService);
  readonly authService = inject(AuthService);
  readonly toastService = inject(ToastService);
  readonly motionService = inject(MotionService);
  private readonly platformId = inject(PLATFORM_ID);
  private readonly router = inject(Router);

  readonly isScrolled = signal(false);
  readonly headerHidden = signal(false);
  readonly mobileMenuOpen = signal(false);
  readonly activeSectionId = signal<string>('home');
  readonly showDrawerSections = signal(false);
  readonly hoveredNavId = signal<string>('home');

  private lastScrollY = 0;
  private lastTouchTime = 0;

  readonly visibleNavItems = computed<EditorialNavItem[]>(() => {
    const c = this.siteContentService.content();
    const firstAlbumCover = this.albumService.albums()[0]?.coverImageUrl || c.heroBgUrl;
    const firstPrint = this.physicalStoreService.photos()[0]?.imageUrl || c.storyBgUrl;

    const all: EditorialNavItem[] = [
      {
        id: 'home',
        index: '01',
        label: c.menuHome || 'Inicio',
        subtitle: 'La Mirada',
        previewUrl: this.siteContentService.getImageUrl(c.heroBgUrl, 900),
        visible: true
      },
      {
        id: 'portfolio',
        index: '02',
        label: c.menuPortfolio || 'Portfolio',
        subtitle: 'Series Curadas',
        previewUrl: this.albumService.getImageUrl(firstAlbumCover, 900),
        visible: true
      },
      {
        id: 'physical-store',
        index: '03',
        label: 'Obras Físicas',
        subtitle: 'Colección Fine Art',
        previewUrl: this.physicalStoreService.getImageUrl(firstPrint, 900),
        visible: this.isPhysicalStoreVisible(),
        isHiddenDraft: this.physicalStoreService.config().isVisible === false
      },
      {
        id: 'about',
        index: '04',
        label: c.menuAbout || 'Sobre mí',
        subtitle: 'La Artista',
        previewUrl: this.siteContentService.getImageUrl(c.aboutImageUrl || c.storyPortraitUrl, 900),
        visible: this.isSectionVisible('isSobreMiVisible'),
        isHiddenDraft: c.isSobreMiVisible === false
      },
      {
        id: 'faq',
        index: '05',
        label: 'FAQ',
        subtitle: 'Proceso & Sesiones',
        previewUrl: this.siteContentService.getImageUrl(c.storyBgUrl, 900),
        visible: this.isSectionVisible('isFaqVisible'),
        isHiddenDraft: c.isFaqVisible === false
      },
      {
        id: 'contact',
        index: '06',
        label: c.menuContact || 'Contacto',
        subtitle: 'Comisiones',
        previewUrl: this.siteContentService.getImageUrl(c.storyPortraitUrl, 900),
        visible: this.isSectionVisible('isContactoVisible'),
        isHiddenDraft: c.isContactoVisible === false
      }
    ];

    return all
      .filter(item => item.visible)
      .map((item, idx) => ({ ...item, index: String(idx + 1).padStart(2, '0') }));
  });

  readonly activePreviewItem = computed(() => {
    const items = this.visibleNavItems();
    const hovered = this.hoveredNavId();
    return items.find(i => i.id === hovered) || items[0];
  });

  readonly activeSectionIsLight = computed(() => {
    const activeId = this.activeSectionId();
    if (!this.isScrolled() || activeId === 'home' || activeId === 'story' || activeId === 'physical-store' || activeId === 'contact') {
      return false;
    }
    const content = this.siteContentService.content();
    if (activeId === 'portfolio') {
      return isLightColor(resolveEditorialBg(content.portfolioBgColor, '#f2ede4'));
    }
    if (activeId === 'about') {
      return isLightColor(resolveEditorialBg(content.sobreMiBgColor, '#faf7f2'));
    }
    if (activeId === 'faq') {
      return isLightColor(resolveEditorialBg(content.faqBgColor, '#f2ede4'));
    }
    return false;
  });

  isPhysicalStoreVisible(): boolean {
    if (this.authService.isAdmin()) return true;
    return this.physicalStoreService.config().isVisible !== false;
  }

  isSectionVisible(key: 'isSobreMiVisible' | 'isFaqVisible' | 'isContactoVisible'): boolean {
    if (this.authService.isAdmin()) return true;
    return this.siteContentService.content()[key] !== false;
  }

  toggleSection(key: 'isSobreMiVisible' | 'isFaqVisible' | 'isContactoVisible', label: string) {
    const current = this.siteContentService.content()[key] !== false;
    const next = !current;
    this.siteContentService.updateContent({ [key]: next }).subscribe({
      next: () => {
        if (next) {
          this.toastService.success(`Sección "${label}" visible para todos los visitantes`);
        } else {
          this.toastService.info(`Sección "${label}" oculta al público (Modo Borrador)`);
        }
      },
      error: (err) => {
        console.error(err);
        this.toastService.error(`Error al actualizar la visibilidad de "${label}"`);
      }
    });
  }

  logout() {
    this.authService.logout();
    this.toastService.info('Sesión cerrada. Modo visor público activo.');
    this.closeMobileMenu();
  }

  cleanHandle(handle?: string): string {
    return (handle || '').replace('@', '').trim();
  }

  private lockScroll() {
    if (isPlatformBrowser(this.platformId)) {
      document.body.style.overflow = 'hidden';
      this.motionService.stop();
    }
  }

  private unlockScroll() {
    if (isPlatformBrowser(this.platformId)) {
      document.body.style.overflow = '';
      this.motionService.start();
    }
  }

  @HostListener('window:scroll', [])
  onWindowScroll() {
    if (!isPlatformBrowser(this.platformId)) return;

    const scroll = window.scrollY || document.documentElement.scrollTop || 0;
    this.isScrolled.set(scroll > 56);

    // Smart hide on fast downward scroll, instant reveal on upward scroll
    if (scroll > 260 && scroll > this.lastScrollY + 12 && !this.mobileMenuOpen()) {
      this.headerHidden.set(true);
    } else if (scroll < this.lastScrollY - 6 || scroll <= 120) {
      this.headerHidden.set(false);
    }
    this.lastScrollY = scroll;

    const sectionIds = ['home', 'portfolio', 'story', 'physical-store', 'about', 'faq', 'contact'];
    let active = 'home';
    for (const id of sectionIds) {
      const el = document.getElementById(id);
      if (el) {
        const rect = el.getBoundingClientRect();
        if (rect.top <= 160 && rect.bottom >= 160) {
          active = id;
          break;
        }
      }
    }
    this.activeSectionId.set(active);
  }

  @HostListener('window:keydown.escape')
  onEscape() {
    if (this.mobileMenuOpen()) {
      this.closeMobileMenu();
    }
  }

  toggleMobileMenu(event?: Event) {
    if (event) {
      event.stopPropagation();
      if (event.type === 'touchstart') {
        this.lastTouchTime = Date.now();
      } else if (event.type === 'click') {
        if (Date.now() - this.lastTouchTime < 400) {
          return;
        }
      }
    }
    const nextState = !this.mobileMenuOpen();
    this.mobileMenuOpen.set(nextState);
    if (nextState) {
      this.headerHidden.set(false);
      this.hoveredNavId.set(this.activeSectionId());
      this.lockScroll();
    } else {
      this.unlockScroll();
    }
  }

  closeMobileMenu() {
    this.mobileMenuOpen.set(false);
    this.unlockScroll();
  }

  navigateTo(targetId: string, event?: Event) {
    if (event) {
      event.preventDefault();
    }
    this.closeMobileMenu();

    if (isPlatformBrowser(this.platformId)) {
      const el = document.getElementById(targetId);
      if (el) {
        this.motionService.scrollTo(el, 0);
        this.activeSectionId.set(targetId);
        return;
      }
    }

    this.router.navigate(['/'], { fragment: targetId });
  }

  ngOnDestroy() {
    this.unlockScroll();
  }
}

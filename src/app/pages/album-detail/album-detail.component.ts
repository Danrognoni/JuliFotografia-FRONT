import { Component, OnInit, OnDestroy, inject, signal, computed, ViewChild, HostListener, PLATFORM_ID } from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { AlbumService } from '../../services/album.service';
import { AuthService } from '../../services/auth.service';
import { ToastService } from '../../services/toast.service';
import { SiteContentService } from '../../services/site-content.service';
import { MotionService } from '../../services/motion.service';
import { Album, AlbumPhoto } from '../../models/album.model';
import { AlbumModalComponent } from '../../components/album-modal/album-modal.component';
import { PhotoCanvasComponent } from '../../components/photo-canvas/photo-canvas.component';
import { CanvasPhoto, PhotoLayoutPayload } from '../../models/canvas-photo.model';
import { ScrollRevealDirective } from '../../directives/scroll-reveal.directive';
import { compressImages, formatBytes } from '../../utils/image-compression.util';
import { getContrastTheme, resolveEditorialBg } from '../../utils/color-contrast.util';

@Component({
  selector: 'app-album-detail',
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule, AlbumModalComponent, PhotoCanvasComponent, ScrollRevealDirective],
  template: `
    <div
      class="min-h-screen select-none pb-24 transition-colors duration-500"
      [style.backgroundColor]="resolvedBg()"
      [style.color]="theme().textPrimary"
    >
      <!-- EDITORIAL MONOGRAPH HEADER -->
      <header
        class="w-full border-b backdrop-blur-md sticky top-0 z-40 transition-colors"
        [style.backgroundColor]="resolvedBg()"
        [style.borderColor]="theme().borderColor"
      >
        <div class="max-w-[1480px] mx-auto px-5 sm:px-8 lg:px-12 py-4 flex items-center justify-between gap-4">
          <a
            routerLink="/"
            class="inline-flex items-baseline gap-3 hover:opacity-75 transition"
          >
            <span class="font-display text-lg sm:text-xl tracking-[0.04em]">
              {{ siteContentService.content().brandName || 'Julieta Marateo' }}
            </span>
            <span class="hidden sm:inline font-mono-meta opacity-55">
              / Archivo
            </span>
          </a>

          <nav class="flex items-center gap-5 sm:gap-8" aria-label="Navegación de álbum">
            <a routerLink="/" class="hidden md:inline editorial-link font-mono-meta opacity-65 hover:opacity-100">
              {{ siteContentService.content().menuHome || 'Inicio' }}
            </a>
            <a routerLink="/" fragment="portfolio" class="hidden md:inline editorial-link font-mono-meta opacity-100">
              {{ siteContentService.content().menuPortfolio || 'Portfolio' }}
            </a>
            <a routerLink="/" fragment="contact" class="hidden md:inline editorial-link font-mono-meta opacity-65 hover:opacity-100">
              {{ siteContentService.content().menuContact || 'Contacto' }}
            </a>

            <button
              type="button"
              (click)="goBack()"
              class="touch-target-48 inline-flex items-center gap-2 px-4 py-2 border text-xs uppercase tracking-[0.16em] hover:border-[#c87d4b] hover:text-[#c87d4b] transition cursor-pointer"
              [style.borderColor]="theme().borderColor"
            >
              <span aria-hidden="true">←</span>
              <span>Portfolio</span>
            </button>
          </nav>
        </div>
      </header>

      <!-- MAIN MONOGRAPH WORKSPACE -->
      <main id="main-content" class="w-full pt-12 sm:pt-20 pb-20">
        @if (loading()) {
          <div class="max-w-[1480px] mx-auto px-5 sm:px-8 lg:px-12 py-32 text-center space-y-4">
            <div class="w-8 h-8 border border-current border-t-[#c87d4b] rounded-full animate-spin mx-auto"></div>
            <p class="font-mono-meta opacity-60">Cargando serie fotográfica...</p>
          </div>
        } @else if (!album()) {
          <div class="max-w-[1480px] mx-auto px-5 sm:px-8 lg:px-12 py-32 text-center space-y-5">
            <span class="font-mono-meta text-[#c87d4b]">404 / Archivo</span>
            <h1 class="font-display text-4xl sm:text-5xl font-light">Serie no encontrada</h1>
            <p class="text-sm opacity-65">El álbum solicitado no existe o fue movido del archivo.</p>
            <button
              type="button"
              (click)="goBack()"
              class="mt-4 px-7 py-3.5 bg-[#12100e] text-[#f2ede4] text-xs uppercase tracking-[0.18em] cursor-pointer"
            >
              Volver al Portfolio
            </button>
          </div>
        } @else {
          <!-- MONUMENTAL MONOGRAPH HEADER -->
          <section class="max-w-[1480px] mx-auto px-5 sm:px-8 lg:px-12 mb-16 sm:mb-24">
            <!-- Admin Toolbar -->
            @if (authService.isAdmin()) {
              <div class="flex items-center gap-3 mb-10 p-4 border bg-white/80 text-neutral-900 border-neutral-300 flex-wrap">
                <span class="font-mono-meta text-neutral-600">Estudio · Gestión de Álbum</span>
                <button
                  type="button"
                  (click)="showEditAlbumModal.set(true)"
                  class="px-3.5 py-2 border border-neutral-300 hover:border-black text-xs font-semibold uppercase tracking-wider cursor-pointer min-h-[44px]"
                >
                  Editar Título &amp; Narrativa
                </button>
                <button
                  type="button"
                  (click)="showAddPhotoModal.set(true)"
                  class="px-4 py-2 bg-[#c87d4b] hover:bg-[#dfa074] text-[#0b0a09] text-xs font-semibold uppercase tracking-wider cursor-pointer min-h-[44px]"
                >
                  + Agregar Fotografías
                </button>
                <button
                  type="button"
                  (click)="adminCanvasMode.set(!adminCanvasMode())"
                  class="px-3.5 py-2 bg-neutral-900 text-white text-xs font-semibold uppercase tracking-wider cursor-pointer min-h-[44px]"
                >
                  {{ adminCanvasMode() ? 'Vista Exposición' : 'Modo Lienzo Libre (Canvas)' }}
                </button>
              </div>
            }

            <!-- Series Metadata Hairline -->
            <div class="flex flex-wrap items-center justify-between gap-4 border-b pb-4 mb-10" [style.borderColor]="theme().borderColor">
              <div class="flex items-center gap-4">
                <span class="font-mono-meta text-[#c87d4b]">Serie Fotográfica</span>
                @if (album()!.subtitle) {
                  <span class="font-mono-meta" [style.color]="theme().textMuted">· {{ album()!.subtitle }}</span>
                }
              </div>
              <span class="font-mono-meta" [style.color]="theme().textMuted">
                {{ album()!.photos?.length || 0 }} Fotografías
              </span>
            </div>

            <!-- Monumental Title & Offset Curatorial Essay -->
            <div class="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end">
              <div class="lg:col-span-8">
                <h1
                  class="editorial-title break-words"
                  style="font-size: clamp(2.1rem, 7vw, 7rem); overflow-wrap: anywhere;"
                  [style.color]="theme().textPrimary"
                >
                  {{ album()!.title || album()!.name }}
                </h1>
              </div>

              <div class="lg:col-span-4 lg:pb-2">
                @if (album()!.description) {
                  <p class="text-sm sm:text-base font-light leading-relaxed" [style.color]="theme().textSecondary">
                    {{ album()!.description }}
                  </p>
                }
              </div>
            </div>
          </section>

          <!-- GALLERY BODY -->
          @if (!album()!.photos || album()!.photos!.length === 0) {
            <div class="max-w-[1480px] mx-auto px-5 sm:px-8 lg:px-12">
              <div class="py-24 text-center border-y" [style.borderColor]="theme().borderColor">
                <h2 class="font-display text-2xl italic mb-2">Este álbum aún no tiene fotografías</h2>
                @if (authService.isAdmin()) {
                  <button
                    type="button"
                    (click)="showAddPhotoModal.set(true)"
                    class="mt-5 px-6 py-3 bg-[#c87d4b] text-[#0b0a09] text-xs font-semibold uppercase tracking-[0.16em] cursor-pointer"
                  >
                    + Subir Primera Foto
                  </button>
                }
              </div>
            </div>
          } @else if (authService.isAdmin() && adminCanvasMode()) {
            <!-- Admin Free-Form Photo Canvas (100% Preserved) -->
            <section class="w-full px-3 sm:px-6 lg:px-10">
              <app-photo-canvas
                #photoCanvas
                [photos]="canvasPhotos()"
                [allowAdminToggle]="authService.isAdmin()"
                (photoClick)="openLightboxForCanvasPhoto($event)"
                (saveLayout)="saveCanvasLayout($event)"
                (deletePhoto)="onDeleteCanvasPhoto($event)"
              />
            </section>
          } @else {
            <!-- PUBLIC DIGITAL PHOTO BOOK MONOGRAPH GALLERY (Natural Aspect Ratios, Asymmetric Rhythm) -->
            <section class="max-w-[1480px] mx-auto px-5 sm:px-8 lg:px-12">
              <div class="grid grid-cols-1 md:grid-cols-12 gap-y-14 sm:gap-y-20 md:gap-x-8 lg:gap-x-10 items-start">
                @for (photo of album()!.photos!; track photo.id; let i = $index) {
                  <figure
                    appScrollReveal="curtain"
                    [revealDelay]="(i % 2) * 90"
                    (click)="openLightboxIndex(i)"
                    (keydown.enter)="openLightboxIndex(i)"
                    tabindex="0"
                    role="button"
                    [attr.aria-label]="'Ampliar fotografía ' + (i + 1) + (photo.caption ? ': ' + photo.caption : '')"
                    data-cursor="AMPLIAR"
                    class="group relative cursor-zoom-in focus-visible:outline-2 focus-visible:outline-[#c87d4b] focus-visible:outline-offset-4"
                    [ngClass]="getPhotoSlotClass(photo, i)"
                  >
                    <div class="relative overflow-hidden bg-[#171513] editorial-frame">
                      <img
                        [src]="albumService.getImageUrl(photo.imageUrl, isWidePhoto(photo, i) ? 1400 : 1000)"
                        [alt]="photo.caption || (album()!.title + ' — Fotografía ' + (i + 1))"
                        [attr.loading]="i < 2 ? 'eager' : 'lazy'"
                        decoding="async"
                        class="w-full h-auto block object-cover transition-transform duration-[1000ms] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.03]"
                      />

                      @if (authService.isAdmin()) {
                        <button
                          type="button"
                          (click)="deletePhotoDirectly(photo, $event)"
                          class="touch-target-48 absolute top-3 right-3 z-20 w-10 h-10 bg-black/80 hover:bg-rose-600 text-white opacity-95 sm:opacity-0 group-hover:opacity-100 transition cursor-pointer"
                          title="Eliminar fotografía"
                          aria-label="Eliminar fotografía"
                        >
                          <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.8" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                          </svg>
                        </button>
                      }
                    </div>

                    <figcaption class="mt-3 flex items-baseline justify-between gap-4 font-mono text-[10px] tracking-[0.16em] uppercase" [style.color]="theme().textMuted">
                      <span>FIG. {{ formatPlate(i) }}</span>
                      @if (photo.caption) {
                        <span class="text-right normal-case font-sans text-xs tracking-normal" [style.color]="theme().textSecondary">
                          {{ photo.caption }}
                        </span>
                      }
                    </figcaption>
                  </figure>
                }
              </div>
            </section>
          }

          <!-- NEXT / PREVIOUS SERIES CURATED NAVIGATION -->
          @if (nextAlbum() || prevAlbum()) {
            <nav
              aria-label="Navegar a otra serie"
              class="max-w-[1480px] mx-auto px-5 sm:px-8 lg:px-12 mt-24 sm:mt-32 pt-12 border-t"
              [style.borderColor]="theme().borderColor"
            >
              <div class="grid grid-cols-1 sm:grid-cols-2 gap-8 items-center">
                @if (prevAlbum(); as prev) {
                  <a
                    [routerLink]="['/album', prev.id]"
                    class="group flex flex-col items-start gap-1.5 py-2"
                  >
                    <span class="font-mono-meta opacity-55">← Serie Anterior</span>
                    <span class="font-display text-3xl sm:text-4xl font-light group-hover:italic group-hover:text-[#c87d4b] transition-all">
                      {{ prev.title || prev.name }}
                    </span>
                  </a>
                } @else {
                  <div></div>
                }

                @if (nextAlbum(); as next) {
                  <a
                    [routerLink]="['/album', next.id]"
                    class="group flex flex-col items-start sm:items-end gap-1.5 py-2"
                  >
                    <span class="font-mono-meta opacity-55">Siguiente Serie →</span>
                    <span class="font-display text-3xl sm:text-4xl font-light group-hover:italic group-hover:text-[#c87d4b] transition-all">
                      {{ next.title || next.name }}
                    </span>
                  </a>
                }
              </div>
            </nav>
          }
        }
      </main>

      <!-- ====================================================================
           MUSEUM DARKROOM LIGHTBOX VIEWER
           (Disappearing UI, Smart Adjacent Preloading, Swipe, Keyboard & Zoom)
           ==================================================================== -->
      @if (activeLightboxIndex() !== null && currentLightboxPhoto()) {
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Visor de fotografía a pantalla completa"
          data-lenis-prevent
          class="fixed inset-0 z-[9995] bg-[#060505]/98 text-[#f2ede4] flex flex-col items-center justify-between p-4 sm:p-7 animate-fadeIn select-none touch-none"
          (click)="closeLightbox()"
        >
          <!-- Minimal Top Floating Bar -->
          <div class="w-full max-w-[1480px] flex items-center justify-between gap-4 z-50" (click)="$event.stopPropagation()">
            <div class="flex items-center gap-4 min-w-0">
              <span class="font-mono text-xs tracking-[0.18em] text-[#c87d4b] shrink-0">
                {{ formatPlate(activeLightboxIndex()!) }} / {{ formatPlate((album()!.photos!.length) - 1) }}
              </span>
              <span class="hidden sm:inline font-display italic text-lg text-[#f2ede4]/80 truncate">
                {{ album()!.title || album()!.name }}
              </span>
            </div>

            <div class="flex items-center gap-2">
              <button
                type="button"
                (click)="toggleZoom($event)"
                class="touch-target-48 px-3.5 py-2 border border-[#f2ede4]/20 hover:border-[#c87d4b] text-[11px] font-mono uppercase tracking-[0.14em] transition cursor-pointer"
                [attr.aria-label]="zoomLevel() > 1 ? 'Restablecer zoom' : 'Ampliar imagen'"
              >
                {{ zoomLevel() > 1 ? '1x' : 'Zoom 2x' }}
              </button>

              @if (authService.isAdmin()) {
                <button
                  type="button"
                  (click)="deleteCurrentLightboxPhoto($event)"
                  class="touch-target-48 px-3 py-2 border border-rose-500/40 text-rose-300 hover:bg-rose-600 hover:text-white text-[11px] font-mono uppercase tracking-[0.14em] transition cursor-pointer"
                  aria-label="Eliminar fotografía"
                >
                  Eliminar
                </button>
              }

              <button
                type="button"
                (click)="closeLightbox(); $event.stopPropagation()"
                class="touch-target-48 w-11 h-11 border border-[#f2ede4]/20 hover:border-[#c87d4b] hover:text-[#c87d4b] transition cursor-pointer"
                aria-label="Cerrar visor"
              >
                ✕
              </button>
            </div>
          </div>

          <!-- Previous Artwork -->
          <button
            type="button"
            (click)="prevLightbox(); $event.stopPropagation()"
            class="touch-target-48 fixed left-3 sm:left-6 top-1/2 -translate-y-1/2 w-12 h-12 border border-[#f2ede4]/15 bg-[#0b0a09]/60 hover:border-[#c87d4b] hover:text-[#c87d4b] transition z-40 cursor-pointer"
            aria-label="Fotografía anterior"
          >
            ←
          </button>

          <!-- Main Artwork Stage -->
          <div
            class="flex-1 w-full flex flex-col items-center justify-center overflow-hidden relative px-2 sm:px-16"
            (click)="$event.stopPropagation()"
            (touchstart)="onTouchStart($event)"
            (touchmove)="onTouchMove($event)"
            (touchend)="onTouchEnd($event)"
          >
            @if (!loadedLightboxImage()) {
              <div class="absolute inset-0 flex items-center justify-center pointer-events-none">
                <div class="w-9 h-9 border border-[#f2ede4]/20 border-t-[#c87d4b] rounded-full animate-spin"></div>
              </div>
            }

            <img
              [src]="albumService.getImageUrl(currentLightboxPhoto()!.imageUrl, 2200)"
              [alt]="currentLightboxPhoto()!.caption || album()!.title || 'Fotografía'"
              (click)="handleImageTap()"
              (load)="loadedLightboxImage.set(true)"
              class="max-h-[78svh] max-w-full object-contain transition-transform duration-200 will-change-transform"
              [style.transform]="'translate3d(' + touchDeltaX() + 'px, ' + (touchDeltaY() > 0 ? touchDeltaY() : 0) + 'px, 0) scale(' + zoomLevel() + ')'"
              [style.cursor]="zoomLevel() > 1 ? 'zoom-out' : 'zoom-in'"
            />
          </div>

          <!-- Next Artwork -->
          <button
            type="button"
            (click)="nextLightbox(); $event.stopPropagation()"
            class="touch-target-48 fixed right-3 sm:right-6 top-1/2 -translate-y-1/2 w-12 h-12 border border-[#f2ede4]/15 bg-[#0b0a09]/60 hover:border-[#c87d4b] hover:text-[#c87d4b] transition z-40 cursor-pointer"
            aria-label="Fotografía siguiente"
          >
            →
          </button>

          <!-- Quiet Bottom Caption & Hint -->
          <div class="w-full max-w-[1480px] flex items-center justify-between gap-4 pt-2 font-mono text-[10px] tracking-[0.15em] uppercase text-[#8f877b]" (click)="$event.stopPropagation()">
            <span class="truncate">{{ currentLightboxPhoto()!.caption || (album()!.subtitle || album()!.title) }}</span>
            <span class="hidden sm:inline shrink-0">← → Navegar · Esc Cerrar</span>
            <span class="sm:hidden shrink-0">Deslizá para navegar</span>
          </div>
        </div>
      }

      <!-- MODAL: ADD PHOTOS TO ALBUM (Admin Preserved) -->
      @if (showAddPhotoModal()) {
        <div class="fixed inset-0 z-[9990] flex items-center justify-center p-3 sm:p-4 bg-black/70 backdrop-blur-sm animate-fadeIn">
          <div class="bg-white rounded-2xl shadow-2xl max-w-lg w-full p-5 sm:p-7 border border-neutral-200 text-neutral-900" (click)="$event.stopPropagation()">
            <div class="flex items-center justify-between pb-4 border-b border-neutral-100">
              <h3 class="text-lg font-bold tracking-tight">Agregar Fotos a "{{ album()?.name }}"</h3>
              <button type="button" (click)="showAddPhotoModal.set(false)" class="touch-target-48 text-neutral-400 hover:text-black p-2 cursor-pointer" aria-label="Cerrar">✕</button>
            </div>

            <form (ngSubmit)="submitAddPhotos()" class="py-5 space-y-4">
              <div>
                <label class="block text-xs font-semibold text-neutral-700 uppercase tracking-wider mb-1.5">
                  Subir Archivo(s) de Foto
                </label>
                <input type="file" (change)="onFilesSelected($event)" multiple accept="image/*" class="block w-full text-xs text-neutral-500 file:mr-3 file:py-2.5 file:px-4 file:border-0 file:text-xs file:font-semibold file:bg-neutral-100 file:text-neutral-800 cursor-pointer" />
              </div>

              @if (compressingFiles()) {
                <div class="p-3 bg-amber-50 border border-amber-200 text-amber-900 text-xs">{{ compressionProgress() || 'Optimizando...' }}</div>
              } @else if (selectedFiles.length > 0) {
                <div class="p-2.5 bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs">{{ selectedFiles.length }} archivo(s) listos para subir</div>
              }

              <div>
                <label class="block text-xs font-semibold text-neutral-700 uppercase tracking-wider mb-1.5">O pegar URL directa</label>
                <input type="text" [(ngModel)]="newPhotoUrl" name="newPhotoUrl" placeholder="https://..." class="w-full px-3.5 py-2.5 border border-neutral-300 text-xs" />
              </div>

              <div>
                <label class="block text-xs font-semibold text-neutral-700 uppercase tracking-wider mb-1.5">Orientación</label>
                <select [(ngModel)]="newPhotoOrientation" name="newPhotoOrientation" class="w-full px-3.5 py-2.5 border border-neutral-300 text-xs bg-white">
                  <option value="portrait">Vertical (Portrait)</option>
                  <option value="landscape">Horizontal (Landscape)</option>
                  <option value="square">Cuadrado (Square)</option>
                </select>
              </div>

              <div>
                <label class="block text-xs font-semibold text-neutral-700 uppercase tracking-wider mb-1.5">Pie de Foto Opcional</label>
                <input type="text" [(ngModel)]="newPhotoCaption" name="newPhotoCaption" class="w-full px-3.5 py-2.5 border border-neutral-300 text-xs" />
              </div>

              <div class="pt-4 border-t border-neutral-100 flex items-center justify-end gap-3">
                <button type="button" (click)="showAddPhotoModal.set(false)" class="px-4 py-2 text-xs font-semibold text-neutral-600 cursor-pointer">Cancelar</button>
                <button type="submit" [disabled]="submittingPhotos() || compressingFiles() || (!selectedFiles.length && !newPhotoUrl.trim())" class="px-6 py-2.5 bg-black text-white text-xs font-bold disabled:opacity-50 cursor-pointer">
                  {{ submittingPhotos() ? 'Subiendo...' : 'Agregar Foto(s)' }}
                </button>
              </div>
            </form>
          </div>
        </div>
      }

      @if (showEditAlbumModal()) {
        <app-album-modal
          [albumToEdit]="album()"
          (close)="showEditAlbumModal.set(false)"
          (saved)="onAlbumUpdated($event)"
        />
      }
    </div>
  `
})
export class AlbumDetailComponent implements OnInit, OnDestroy {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly platformId = inject(PLATFORM_ID);
  readonly albumService = inject(AlbumService);
  readonly authService = inject(AuthService);
  readonly siteContentService = inject(SiteContentService);
  private readonly toastService = inject(ToastService);
  private readonly motionService = inject(MotionService);

  readonly album = signal<Album | null>(null);
  readonly loading = signal(true);
  readonly adminCanvasMode = signal(false);

  // Lightbox & Touch State
  readonly activeLightboxIndex = signal<number | null>(null);
  readonly touchDeltaX = signal<number>(0);
  readonly touchDeltaY = signal<number>(0);
  readonly isSwiping = signal<boolean>(false);
  readonly zoomLevel = signal<number>(1);
  readonly loadedLightboxImage = signal<boolean>(false);
  private touchStartX = 0;
  private touchStartY = 0;
  private lastTapTime = 0;
  private previouslyFocusedEl: HTMLElement | null = null;

  // Admin Modals
  readonly showEditAlbumModal = signal(false);
  readonly showAddPhotoModal = signal(false);
  readonly submittingPhotos = signal(false);
  readonly compressingFiles = signal(false);
  readonly compressionProgress = signal('');

  selectedFiles: File[] = [];
  newPhotoUrl = '';
  newPhotoCaption = '';
  newPhotoOrientation: 'portrait' | 'landscape' | 'square' = 'portrait';

  @ViewChild('photoCanvas') photoCanvasComponent?: PhotoCanvasComponent;

  readonly resolvedBg = computed(() => {
    const alb = this.album();
    const darkroomSeries = alb?.id === 'moda' || alb?.id === 'mirada-libre';
    return resolveEditorialBg(alb?.backgroundColor, darkroomSeries ? '#0e0d0c' : '#f2ede4');
  });

  readonly theme = computed(() => getContrastTheme(this.resolvedBg()));

  readonly currentAlbumIdx = computed(() => {
    const id = this.album()?.id;
    if (!id) return -1;
    return this.albumService.albums().findIndex(a => a.id === id);
  });

  readonly prevAlbum = computed(() => {
    const list = this.albumService.albums();
    const idx = this.currentAlbumIdx();
    if (list.length < 2 || idx < 0) return null;
    return list[(idx - 1 + list.length) % list.length];
  });

  readonly nextAlbum = computed(() => {
    const list = this.albumService.albums();
    const idx = this.currentAlbumIdx();
    if (list.length < 2 || idx < 0) return null;
    return list[(idx + 1) % list.length];
  });

  ngOnInit() {
    this.siteContentService.loadContent().subscribe();
    if (this.albumService.albums().length === 0) {
      this.albumService.loadAlbums().subscribe();
    }
    this.route.paramMap.subscribe(params => {
      const albumId = params.get('id');
      if (albumId) {
        this.fetchAlbum(albumId);
        if (isPlatformBrowser(this.platformId)) {
          this.motionService.scrollTo(0);
        }
      }
    });
  }

  ngOnDestroy() {
    if (isPlatformBrowser(this.platformId)) {
      document.body.style.overflow = '';
      this.motionService.start();
    }
  }

  fetchAlbum(id: string) {
    const preloaded = this.albumService.albums().find(a => a.id === id);
    if (preloaded) {
      this.album.set(preloaded);
      this.loading.set(false);
    } else {
      this.loading.set(true);
    }

    this.albumService.getAlbumById(id).subscribe({
      next: (data) => {
        if (data && data.id) {
          this.album.set(data);
        }
        this.loading.set(false);
        this.motionService.refresh();
      },
      error: (err) => {
        console.warn('[AlbumDetail] Cold-start o error cargando álbum:', err);
        this.loading.set(false);
      }
    });
  }

  goBack() {
    this.router.navigate(['/'], { fragment: 'portfolio' });
  }

  formatPlate(i: number): string {
    return String(i + 1).padStart(2, '0');
  }

  isWidePhoto(photo: AlbumPhoto, index: number): boolean {
    if (photo.orientation === 'landscape') return true;
    if (photo.width && photo.height && photo.width > photo.height * 1.15) return true;
    return index === 0 && photo.orientation !== 'portrait';
  }

  /**
   * Asymmetric photo-book monograph layout respecting natural orientations
   */
  getPhotoSlotClass(photo: AlbumPhoto, index: number): string {
    const wide = this.isWidePhoto(photo, index);
    if (index === 0 && wide) return 'md:col-span-10 md:col-start-2';
    if (wide) {
      return index % 2 === 0 ? 'md:col-span-8' : 'md:col-span-8 md:col-start-5';
    }
    const mod = index % 4;
    if (mod === 1) return 'md:col-span-5 md:col-start-2 md:mt-6';
    if (mod === 2) return 'md:col-span-5 md:col-start-8 md:mt-20';
    if (mod === 3) return 'md:col-span-6 md:col-start-4';
    return 'md:col-span-5 md:col-start-1';
  }

  readonly canvasPhotos = computed<CanvasPhoto[]>(() => {
    const currentAlbum = this.album();
    if (!currentAlbum || !currentAlbum.photos) return [];
    return currentAlbum.photos.map((p, idx) => ({
      id: p.id,
      url: this.albumService.getImageUrl(p.imageUrl),
      title: p.caption,
      caption: p.caption,
      x: p.x || 0,
      y: p.y || 0,
      width: p.width || (p.orientation === 'portrait' ? 400 : 520),
      height: p.height || (p.orientation === 'portrait' ? 540 : 360),
      zIndex: p.zIndex || (idx + 1),
      orientation: p.orientation
    }));
  });

  openLightboxForCanvasPhoto(canvasPhoto: CanvasPhoto) {
    const photos = this.album()?.photos || [];
    const index = photos.findIndex(p => p.id === canvasPhoto.id);
    if (index !== -1) this.openLightboxIndex(index);
  }

  saveCanvasLayout(payload: PhotoLayoutPayload[]) {
    const currentAlbum = this.album();
    if (!currentAlbum) return;
    this.albumService.updatePhotosLayout(payload).subscribe({
      next: () => {
        this.toastService.show('Diseño del lienzo guardado exitosamente', 'success');
        this.photoCanvasComponent?.notifySaveSuccess();
        this.album.update(alb => {
          if (!alb || !alb.photos) return alb;
          const updatedPhotos: AlbumPhoto[] = alb.photos.map(p => {
            const match = payload.find(item => String(item.id) === String(p.id));
            return match ? { ...p, x: match.x, y: match.y, width: match.width, height: match.height, zIndex: match.zIndex } : p;
          });
          return { ...alb, photos: updatedPhotos };
        });
      },
      error: () => {
        this.toastService.show('Error al guardar el diseño.', 'error');
        this.photoCanvasComponent?.notifySaveError();
      }
    });
  }

  openLightboxIndex(index: number) {
    if (isPlatformBrowser(this.platformId)) {
      this.previouslyFocusedEl = document.activeElement as HTMLElement | null;
      document.body.style.overflow = 'hidden';
      this.motionService.stop();
    }
    this.zoomLevel.set(1);
    this.loadedLightboxImage.set(false);
    this.touchDeltaX.set(0);
    this.touchDeltaY.set(0);
    this.activeLightboxIndex.set(index);
    this.preloadAdjacent(index);
  }

  private preloadAdjacent(index: number) {
    if (!isPlatformBrowser(this.platformId)) return;
    const photos = this.album()?.photos || [];
    if (photos.length < 2) return;
    const nextIdx = (index + 1) % photos.length;
    const prevIdx = (index - 1 + photos.length) % photos.length;
    [photos[nextIdx], photos[prevIdx]].forEach(p => {
      if (p?.imageUrl) {
        const img = new Image();
        img.src = this.albumService.getImageUrl(p.imageUrl, 2200);
      }
    });
  }

  closeLightbox() {
    this.activeLightboxIndex.set(null);
    this.zoomLevel.set(1);
    this.touchDeltaX.set(0);
    this.touchDeltaY.set(0);
    if (isPlatformBrowser(this.platformId)) {
      document.body.style.overflow = '';
      this.motionService.start();
      this.previouslyFocusedEl?.focus?.();
    }
  }

  currentLightboxPhoto(): AlbumPhoto | null {
    const idx = this.activeLightboxIndex();
    if (idx === null) return null;
    return (this.album()?.photos || [])[idx] || null;
  }

  prevLightbox() {
    const idx = this.activeLightboxIndex();
    if (idx === null) return;
    const total = (this.album()?.photos || []).length;
    const nextIdx = (idx - 1 + total) % total;
    this.loadedLightboxImage.set(false);
    this.zoomLevel.set(1);
    this.activeLightboxIndex.set(nextIdx);
    this.preloadAdjacent(nextIdx);
  }

  nextLightbox() {
    const idx = this.activeLightboxIndex();
    if (idx === null) return;
    const total = (this.album()?.photos || []).length;
    const nextIdx = (idx + 1) % total;
    this.loadedLightboxImage.set(false);
    this.zoomLevel.set(1);
    this.activeLightboxIndex.set(nextIdx);
    this.preloadAdjacent(nextIdx);
  }

  onTouchStart(event: TouchEvent) {
    if (event.touches.length === 1) {
      this.touchStartX = event.touches[0].clientX;
      this.touchStartY = event.touches[0].clientY;
      this.isSwiping.set(true);
    }
  }

  onTouchMove(event: TouchEvent) {
    if (!this.isSwiping() || event.touches.length !== 1 || this.zoomLevel() > 1) return;
    this.touchDeltaX.set(event.touches[0].clientX - this.touchStartX);
    this.touchDeltaY.set(event.touches[0].clientY - this.touchStartY);
  }

  onTouchEnd(_event: TouchEvent) {
    if (!this.isSwiping()) return;
    this.isSwiping.set(false);
    const dx = this.touchDeltaX();
    const dy = this.touchDeltaY();
    this.touchDeltaX.set(0);
    this.touchDeltaY.set(0);
    if (this.zoomLevel() > 1) return;

    if (dy > 90 && Math.abs(dx) < 70) {
      this.closeLightbox();
      return;
    }
    if (dx > 50) this.prevLightbox();
    else if (dx < -50) this.nextLightbox();
  }

  handleImageTap() {
    const now = Date.now();
    if (now - this.lastTapTime < 300) {
      this.zoomLevel.update(z => (z > 1 ? 1 : 2));
    }
    this.lastTapTime = now;
  }

  toggleZoom(event: Event) {
    event.stopPropagation();
    this.zoomLevel.update(z => (z > 1 ? 1 : 2));
  }

  @HostListener('window:keydown', ['$event'])
  handleKeyboardEvent(event: KeyboardEvent) {
    if (this.activeLightboxIndex() !== null) {
      if (event.key === 'Escape') this.closeLightbox();
      else if (event.key === 'ArrowLeft') this.prevLightbox();
      else if (event.key === 'ArrowRight') this.nextLightbox();
    }
  }

  async onFilesSelected(event: Event) {
    const input = event.target as HTMLInputElement;
    if (!input.files || input.files.length === 0) return;
    const rawFiles = Array.from(input.files);
    this.compressingFiles.set(true);
    this.compressionProgress.set(`Optimizando 0 de ${rawFiles.length}...`);

    try {
      const results = await compressImages(rawFiles, { maxDimension: 2048, quality: 0.82 }, (done, total) => {
        this.compressionProgress.set(`Optimizando imagen ${done} de ${total}...`);
      });
      this.selectedFiles = results.map(r => r.file);
      const totalOrig = results.reduce((acc, r) => acc + r.originalSize, 0);
      const totalComp = results.reduce((acc, r) => acc + r.compressedSize, 0);
      const savings = totalOrig > 0 ? Math.round(((totalOrig - totalComp) / totalOrig) * 100) : 0;
      this.toastService.success(`Fotos optimizadas: ${formatBytes(totalOrig)} → ${formatBytes(totalComp)} (${savings}% ahorro)`);
    } catch {
      this.selectedFiles = rawFiles;
    } finally {
      this.compressingFiles.set(false);
      this.compressionProgress.set('');
    }
  }

  submitAddPhotos() {
    const currentAlbum = this.album();
    if (!currentAlbum) return;
    this.submittingPhotos.set(true);

    if (this.selectedFiles.length > 0) {
      this.albumService.addPhotosMultipartToAlbum(
        currentAlbum.id,
        this.selectedFiles,
        this.newPhotoCaption.trim() || undefined,
        this.newPhotoOrientation
      ).subscribe({
        next: () => {
          this.submittingPhotos.set(false);
          this.toastService.success('Fotografías agregadas al álbum');
          this.resetAddPhotoForm();
          this.fetchAlbum(currentAlbum.id);
        },
        error: () => {
          this.submittingPhotos.set(false);
          this.toastService.error('Error al subir fotografías');
        }
      });
    } else if (this.newPhotoUrl.trim()) {
      this.albumService.addPhotoToAlbum(currentAlbum.id, {
        imageUrl: this.newPhotoUrl.trim(),
        caption: this.newPhotoCaption.trim() || undefined,
        orientation: this.newPhotoOrientation
      }).subscribe({
        next: () => {
          this.submittingPhotos.set(false);
          this.toastService.success('Fotografía agregada al álbum');
          this.resetAddPhotoForm();
          this.fetchAlbum(currentAlbum.id);
        },
        error: () => {
          this.submittingPhotos.set(false);
          this.toastService.error('Error al agregar fotografía');
        }
      });
    }
  }

  resetAddPhotoForm() {
    this.selectedFiles = [];
    this.newPhotoUrl = '';
    this.newPhotoCaption = '';
    this.showAddPhotoModal.set(false);
  }

  onAlbumUpdated(updated: Album) {
    this.album.set(updated);
    this.showEditAlbumModal.set(false);
  }

  deletePhotoDirectly(photo: AlbumPhoto, event: Event) {
    event.stopPropagation();
    const currentAlbum = this.album();
    if (!currentAlbum) return;
    if (!confirm('¿Estás segura de eliminar esta fotografía del álbum?')) return;
    this.albumService.deleteAlbumPhoto(currentAlbum.id, photo.id).subscribe({
      next: () => {
        this.toastService.success('Fotografía eliminada');
        this.album.update(alb => alb ? { ...alb, photos: (alb.photos || []).filter(p => p.id !== photo.id) } : alb);
      },
      error: () => this.toastService.error('Error al eliminar la fotografía')
    });
  }

  onDeleteCanvasPhoto(photo: CanvasPhoto) {
    const currentAlbum = this.album();
    if (!currentAlbum) return;
    if (!confirm('¿Eliminar esta fotografía del álbum?')) return;
    this.albumService.deleteAlbumPhoto(currentAlbum.id, String(photo.id)).subscribe({
      next: () => {
        this.toastService.success('Fotografía eliminada');
        this.album.update(alb => alb ? { ...alb, photos: (alb.photos || []).filter(p => String(p.id) !== String(photo.id)) } : alb);
      },
      error: () => this.toastService.error('Error al eliminar la fotografía')
    });
  }

  deleteCurrentLightboxPhoto(event: Event) {
    event.stopPropagation();
    const photo = this.currentLightboxPhoto();
    const currentAlbum = this.album();
    if (!photo || !currentAlbum) return;
    if (!confirm('¿Eliminar esta fotografía del álbum?')) return;
    this.albumService.deleteAlbumPhoto(currentAlbum.id, photo.id).subscribe({
      next: () => {
        this.toastService.success('Fotografía eliminada');
        this.closeLightbox();
        this.album.update(alb => alb ? { ...alb, photos: (alb.photos || []).filter(p => p.id !== photo.id) } : alb);
      },
      error: () => this.toastService.error('Error al eliminar la fotografía')
    });
  }
}

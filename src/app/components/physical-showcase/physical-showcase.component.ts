import { Component, EventEmitter, OnInit, Output, inject, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { PhysicalPhotoItem } from '../../models/physical-photo.model';
import { PhysicalStoreService } from '../../services/physical-store.service';
import { AuthService } from '../../services/auth.service';
import { ToastService } from '../../services/toast.service';
import { MotionService } from '../../services/motion.service';
import { ScrollRevealDirective } from '../../directives/scroll-reveal.directive';
import { isLightColor, resolveEditorialBg } from '../../utils/color-contrast.util';
import { PhysicalDetailDrawerComponent } from './physical-detail-drawer.component';

@Component({
  selector: 'app-physical-showcase',
  standalone: true,
  imports: [CommonModule, PhysicalDetailDrawerComponent, ScrollRevealDirective],
  template: `
    <section
      id="physical-store"
      class="w-full py-24 sm:py-32 lg:py-40 relative overflow-x-clip transition-colors duration-500"
      [ngStyle]="sectionBackgroundStyle()"
      [ngClass]="isLightBg() ? 'text-[#12100e]' : 'text-[#f2ede4]'"
    >
      <!-- Subtle Warm Darkroom Gallery Spotlight -->
      @if (!isLightBg()) {
        <div
          class="absolute inset-0 pointer-events-none"
          style="background: radial-gradient(ellipse 65% 40% at 50% 0%, rgba(200,125,75,0.08) 0%, transparent 72%);"
          aria-hidden="true"
        ></div>
      }

      <div class="max-w-[1480px] mx-auto px-5 sm:px-8 lg:px-12 relative z-10">
        <!-- Chapter Hairline Index Bar -->
        <div
          class="flex flex-wrap items-center justify-between gap-4 border-b pb-5 mb-12 sm:mb-16"
          [ngClass]="isLightBg() ? 'border-[#12100e]/12' : 'border-[#f2ede4]/12'"
        >
          <div class="flex items-center gap-4">
            <span class="font-mono-meta text-[#c87d4b]">04 / Colección Fine Art · Venta Directa</span>
            <span class="hidden sm:inline font-mono-meta opacity-55">
              {{ storeService.photos().length }} Ediciones Físicas
            </span>
          </div>

          <span class="font-mono text-[10px] tracking-[0.16em] uppercase opacity-55">
            Mercado Pago · WhatsApp Directo
          </span>
        </div>

        <!-- Monumental Gallery Collection Header -->
        <div class="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end mb-14 sm:mb-20">
          <div class="lg:col-span-7 space-y-4">
            <h2
              appScrollReveal="fade-up"
              class="editorial-title"
              style="font-size: var(--text-display);"
            >
              {{ titleParts().first }}
              @if (titleParts().second) {
                <span class="italic font-light block sm:inline"> {{ titleParts().second }}</span>
              }
            </h2>
          </div>

          <div class="lg:col-span-5 space-y-6 lg:text-right flex flex-col lg:items-end">
            <p
              appScrollReveal="fade-up"
              [revealDelay]="100"
              class="text-sm sm:text-base font-light leading-relaxed max-w-md"
              [ngClass]="isLightBg() ? 'text-[#47423c]' : 'text-[#c7bfb3]'"
            >
              {{ storeService.config().sectionSubtitle || 'Obras de autor impresas en papel fotográfico Fine Art con enmarcados artesanales. Piezas de edición limitada listas para colgar.' }}
            </p>

            <!-- Admin Controls (Preserved 100%) -->
            @if (authService.isAdmin()) {
              <div class="flex items-center gap-2.5 flex-wrap">
                <button
                  type="button"
                  (click)="editConfig.emit()"
                  class="min-h-[44px] px-4 py-2 text-xs font-semibold uppercase tracking-[0.14em] border transition cursor-pointer"
                  [ngClass]="isLightBg() ? 'border-[#12100e]/25 hover:border-[#12100e]' : 'border-[#f2ede4]/25 hover:border-[#c87d4b] hover:text-[#c87d4b]'"
                >
                  Personalizar Tienda
                </button>
                <button
                  type="button"
                  (click)="addPhoto.emit()"
                  class="min-h-[44px] px-4 py-2 text-xs font-semibold uppercase tracking-[0.14em] bg-[#c87d4b] hover:bg-[#dfa074] text-[#0b0a09] transition cursor-pointer"
                >
                  + Nueva Obra Física
                </button>
              </div>
            }
          </div>
        </div>

        <!-- Minimal Hairline Filter Bar (Zero Marketplace Pills) -->
        <div
          class="flex items-center justify-between gap-4 border-y py-3 mb-14 sm:mb-20 flex-wrap"
          [ngClass]="isLightBg() ? 'border-[#12100e]/12' : 'border-[#f2ede4]/12'"
        >
          <div class="flex items-center gap-7" role="tablist" aria-label="Filtrar obras físicas">
            <button
              type="button"
              role="tab"
              [attr.aria-selected]="activeFilter() === 'all'"
              (click)="activeFilter.set('all')"
              class="font-mono-meta py-2 min-h-[44px] border-b-2 transition-colors cursor-pointer"
              [ngClass]="activeFilter() === 'all' ? 'border-[#c87d4b] opacity-100' : 'border-transparent opacity-50 hover:opacity-90'"
            >
              Todas ({{ storeService.photos().length }})
            </button>
            <button
              type="button"
              role="tab"
              [attr.aria-selected]="activeFilter() === 'available'"
              (click)="activeFilter.set('available')"
              class="font-mono-meta py-2 min-h-[44px] border-b-2 transition-colors cursor-pointer"
              [ngClass]="activeFilter() === 'available' ? 'border-[#c87d4b] opacity-100' : 'border-transparent opacity-50 hover:opacity-90'"
            >
              Disponibles ({{ availableCount() }})
            </button>
          </div>

          <span class="font-mono text-[10px] tracking-[0.14em] uppercase opacity-55">
            Embalaje de conservación · Envíos coordinados
          </span>
        </div>

        @if (filteredPhotos().length > 0) {
          <!-- ================================================================
               FEATURED MASTERPIECE SPOTLIGHT (Obra Destacada de Gran Formato)
               ================================================================ -->
          @if (featuredPhoto(); as featured) {
            <article
              appScrollReveal="fade-up"
              (click)="onSelectPhoto(featured)"
              (keydown.enter)="onSelectPhoto(featured)"
              tabindex="0"
              role="button"
              data-cursor="ADQUIRIR"
              class="group grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center pb-16 sm:pb-24 mb-16 sm:mb-24 border-b cursor-pointer"
              [ngClass]="isLightBg() ? 'border-[#12100e]/12' : 'border-[#f2ede4]/12'"
            >
              <!-- Archival Mounted Print Presentation -->
              <div class="lg:col-span-7 relative">
                <div
                  class="relative w-full p-5 sm:p-10 lg:p-14 transition-colors duration-500"
                  [ngClass]="isLightBg() ? 'bg-[#e6dfd3]/65' : 'bg-[#171513]'"
                >
                  <div class="relative aspect-[4/3] sm:aspect-[16/11] w-full overflow-hidden flex items-center justify-center">
                    <img
                      [src]="storeService.getImageUrl(featured.imageUrl, 1200)"
                      [alt]="cleanTitle(featured.title)"
                      loading="eager"
                      decoding="async"
                      class="max-w-full max-h-full w-auto h-auto object-contain shadow-[0_26px_70px_rgba(0,0,0,0.55)] transition-transform duration-1000 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.03]"
                    />
                  </div>

                  <!-- Admin Actions -->
                  @if (authService.isAdmin()) {
                    <div class="absolute top-4 right-4 flex items-center gap-1.5" (click)="$event.stopPropagation()">
                      <button
                        type="button"
                        (click)="editPhoto.emit(featured)"
                        class="touch-target-48 w-10 h-10 bg-black/80 hover:bg-[#c87d4b] text-white hover:text-black transition cursor-pointer"
                        title="Editar obra"
                      >
                        <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.8" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
                        </svg>
                      </button>
                      <button
                        type="button"
                        (click)="confirmDelete(featured)"
                        class="touch-target-48 w-10 h-10 bg-black/80 hover:bg-rose-600 text-white transition cursor-pointer"
                        title="Eliminar obra"
                      >
                        <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.8" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                        </svg>
                      </button>
                    </div>
                  }
                </div>
              </div>

              <!-- Curatorial Museum Plaque -->
              <div class="lg:col-span-5 space-y-6 sm:space-y-8">
                <div class="space-y-2">
                  <div class="flex items-center gap-3">
                    <span class="font-mono-meta text-[#c87d4b]">Obra Destacada · Ed. 01</span>
                    @if (featured.isSoldOut) {
                      <span class="font-mono-meta text-rose-400">· Agotada</span>
                    }
                  </div>
                  <h3
                    class="font-display italic font-light leading-[1.02] group-hover:text-[#c87d4b] transition-colors duration-300"
                    style="font-size: clamp(2.1rem, 4vw, 3.6rem);"
                  >
                    {{ cleanTitle(featured.title) }}
                  </h3>
                </div>

                @if (featured.customAttributes && featured.customAttributes.length > 0) {
                  <dl
                    class="divide-y border-y"
                    [ngClass]="isLightBg() ? 'divide-[#12100e]/10 border-[#12100e]/12' : 'divide-[#f2ede4]/10 border-[#f2ede4]/12'"
                  >
                    @for (attr of featured.customAttributes; track attr.label) {
                      <div class="py-3 flex items-baseline justify-between gap-4">
                        <dt class="font-mono-meta opacity-55">{{ attr.label }}</dt>
                        <dd class="text-sm font-light">{{ attr.value }}</dd>
                      </div>
                    }
                  </dl>
                }

                <div class="flex flex-wrap items-end justify-between gap-6 pt-2">
                  <div>
                    <span class="font-mono-meta opacity-55 block mb-1">Valor de Colección</span>
                    <span class="font-display text-3xl sm:text-4xl font-normal tracking-tight">
                      {{ storeService.formatPrice(featured.price, featured.currency) }}
                    </span>
                  </div>

                  <button
                    type="button"
                    class="inline-flex items-center gap-3 px-7 py-3.5 min-h-[48px] text-xs font-semibold uppercase tracking-[0.18em] transition-all duration-400 cursor-pointer"
                    [ngClass]="featured.isSoldOut
                      ? 'border border-current/25 opacity-55'
                      : (isLightBg() ? 'bg-[#12100e] text-[#f2ede4] hover:bg-[#c87d4b] hover:text-[#0b0a09]' : 'bg-[#f2ede4] text-[#0b0a09] hover:bg-[#c87d4b]')"
                  >
                    <span>{{ featured.isSoldOut ? 'Consultar Tirada' : 'Adquirir Obra' }}</span>
                    <span class="transition-transform duration-300 group-hover:translate-x-1">→</span>
                  </button>
                </div>
              </div>
            </article>
          }

          <!-- ================================================================
               CURATED FINE ART PRINT WALL (Remaining Editions — Zero Marketplace Cards)
               ================================================================ -->
          @if (galleryPhotos().length > 0) {
            <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-8 lg:gap-x-10 gap-y-16 sm:gap-y-20 items-start">
              @for (photo of galleryPhotos(); track photo.id; let i = $index) {
                <article
                  appScrollReveal="curtain"
                  [revealDelay]="(i % 3) * 90"
                  (click)="onSelectPhoto(photo)"
                  (keydown.enter)="onSelectPhoto(photo)"
                  tabindex="0"
                  role="button"
                  data-cursor="ADQUIRIR"
                  class="group relative cursor-pointer flex flex-col focus-visible:outline-2 focus-visible:outline-[#c87d4b] focus-visible:outline-offset-4"
                  [ngClass]="i % 3 === 1 ? 'lg:mt-14' : ''"
                >
                  <!-- Archival Darkroom Passe-Partout Mount (Preserves Exact Photo Framing) -->
                  <div
                    class="relative w-full aspect-[4/5] p-5 sm:p-7 flex items-center justify-center overflow-hidden border transition-colors duration-500"
                    [ngClass]="isLightBg() ? 'bg-[#e6dfd3]/65 group-hover:bg-[#e6dfd3] border-[#12100e]/8' : 'bg-[#171513] group-hover:bg-[#1e1b18] border-[#f2ede4]/8'"
                  >
                    <img
                      [src]="storeService.getImageUrl(photo.imageUrl, 800)"
                      [alt]="cleanTitle(photo.title)"
                      loading="eager"
                      decoding="async"
                      class="w-full h-full object-cover shadow-[0_18px_45px_rgba(0,0,0,0.45)] transition-transform duration-[1000ms] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.035]"
                    />

                    @if (photo.isSoldOut) {
                      <span class="absolute top-3 left-3 px-2.5 py-1 bg-[#0b0a09]/85 text-rose-300 font-mono text-[10px] tracking-[0.16em] uppercase">
                        Agotado
                      </span>
                    }

                    @if (!photo.isActive && authService.isAdmin()) {
                      <span class="absolute top-3 left-3 px-2.5 py-1 bg-amber-500/20 text-amber-300 border border-amber-500/40 font-mono text-[10px] uppercase">
                        Oculta
                      </span>
                    }

                    <!-- Admin Quick Controls -->
                    @if (authService.isAdmin()) {
                      <div class="absolute bottom-3 right-3 flex items-center gap-1.5 opacity-95 sm:opacity-0 group-hover:opacity-100 transition-opacity" (click)="$event.stopPropagation()">
                        <button
                          type="button"
                          (click)="editPhoto.emit(photo)"
                          class="touch-target-48 w-9 h-9 bg-black/80 hover:bg-[#c87d4b] text-white hover:text-black transition cursor-pointer"
                          title="Editar foto física"
                        >
                          <svg class="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.8" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
                          </svg>
                        </button>
                        <button
                          type="button"
                          (click)="confirmDelete(photo)"
                          class="touch-target-48 w-9 h-9 bg-black/80 hover:bg-rose-600 text-white transition cursor-pointer"
                          title="Eliminar foto física"
                        >
                          <svg class="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.8" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                          </svg>
                        </button>
                      </div>
                    }
                  </div>

                  <!-- Museum Print Plaque Below Frame (Zero White Box) -->
                  <div
                    class="pt-4 mt-1 border-t space-y-2.5"
                    [ngClass]="isLightBg() ? 'border-[#12100e]/12' : 'border-[#f2ede4]/12'"
                  >
                    <div class="flex items-baseline justify-between gap-3">
                      <span class="font-mono text-[10px] tracking-[0.16em] text-[#c87d4b]">
                        ED. {{ formatEditionNumber(i + 2) }}
                      </span>
                      @if (photo.customAttributes && photo.customAttributes.length > 0) {
                        <span class="font-mono text-[10px] tracking-[0.1em] uppercase opacity-55 truncate">
                          {{ summarizeSpecs(photo) }}
                        </span>
                      }
                    </div>

                    <div class="flex items-baseline justify-between gap-4">
                      <h3 class="font-display text-2xl font-light group-hover:italic group-hover:text-[#c87d4b] transition-all duration-300 truncate">
                        {{ cleanTitle(photo.title) }}
                      </h3>
                      <span class="font-display text-xl shrink-0">
                        {{ storeService.formatPrice(photo.price, photo.currency) }}
                      </span>
                    </div>

                    <div class="flex items-center justify-between pt-1">
                      <span class="text-[11px] uppercase tracking-[0.16em] opacity-60 group-hover:opacity-100 group-hover:text-[#c87d4b] transition-colors inline-flex items-center gap-1.5">
                        <span>{{ photo.isSoldOut ? 'Agotado · Consultar' : 'Ver obra & adquirir' }}</span>
                        <span class="transition-transform duration-300 group-hover:translate-x-1">→</span>
                      </span>
                    </div>
                  </div>
                </article>
              }
            </div>
          }
        } @else {
          <div
            class="py-20 text-center border-y"
            [ngClass]="isLightBg() ? 'border-[#12100e]/12' : 'border-[#f2ede4]/12'"
          >
            <h3 class="font-display text-3xl italic font-light mb-2">Próximamente nuevas ediciones físicas</h3>
            <p class="text-sm opacity-65 max-w-md mx-auto mb-6">
              Estamos preparando una selección exclusiva de impresiones Fine Art.
            </p>
            @if (authService.isAdmin()) {
              <button
                type="button"
                (click)="addPhoto.emit()"
                class="px-5 py-3 bg-[#c87d4b] text-[#0b0a09] font-semibold text-xs uppercase tracking-[0.16em] cursor-pointer"
              >
                + Agregar Primera Obra
              </button>
            }
          </div>
        }
      </div>

      <!-- Luxury Fine-Art Acquisition Drawer / Mobile Sheet -->
      <app-physical-detail-drawer
        [photo]="storeService.selectedPhoto()"
        [isOpen]="storeService.isDrawerOpen()"
        (close)="storeService.closeDetail()"
      />
    </section>
  `
})
export class PhysicalShowcaseComponent implements OnInit {
  @Output() editConfig = new EventEmitter<void>();
  @Output() addPhoto = new EventEmitter<void>();
  @Output() editPhoto = new EventEmitter<PhysicalPhotoItem>();

  readonly storeService = inject(PhysicalStoreService);
  readonly authService = inject(AuthService);
  private readonly toastService = inject(ToastService);
  private readonly motionService = inject(MotionService);

  readonly activeFilter = signal<'all' | 'available'>('all');

  ngOnInit() {
    this.storeService.loadStore(this.authService.isAdmin());
    setTimeout(() => this.motionService.refresh(), 400);
  }

  readonly titleParts = computed(() => {
    const raw = (this.storeService.config().sectionTitle || 'Fotos Físicas de Colección').trim();
    const words = raw.split(/\s+/);
    if (words.length <= 2) return { first: raw, second: '' };
    return {
      first: words.slice(0, 2).join(' '),
      second: words.slice(2).join(' ')
    };
  });

  readonly availableCount = computed(() => {
    return this.storeService.photos().filter(p => !p.isSoldOut && p.isActive).length;
  });

  readonly filteredPhotos = computed(() => {
    const photos = this.storeService.photos();
    const filter = this.activeFilter();
    const isAdmin = this.authService.isAdmin();

    return photos.filter(p => {
      if (!isAdmin && !p.isActive) return false;
      if (filter === 'available') return !p.isSoldOut;
      return true;
    });
  });

  readonly featuredPhoto = computed(() => this.filteredPhotos()[0] || null);
  readonly galleryPhotos = computed(() => this.filteredPhotos().slice(1));

  readonly isLightBg = computed(() => {
    const bg = this.storeService.config().backgroundStyle;
    if (!bg) return false;
    if (bg.type === 'color') {
      const resolved = resolveEditorialBg(bg.value, '#11100f');
      return isLightColor(resolved);
    }
    return false;
  });

  readonly sectionBackgroundStyle = computed(() => {
    const bg = this.storeService.config().backgroundStyle;
    if (!bg || bg.type === 'color') {
      return { backgroundColor: resolveEditorialBg(bg?.value, '#11100f') };
    }
    if (bg.type === 'gradient') {
      return { backgroundImage: bg.value || 'linear-gradient(135deg, #141210 0%, #0b0a09 100%)' };
    }
    if (bg.type === 'image') {
      const url = this.storeService.getImageUrl(bg.value, 1600);
      return {
        backgroundImage: `linear-gradient(to bottom, rgba(11,10,9,0.78), rgba(11,10,9,0.92)), url(${url})`,
        backgroundSize: 'cover',
        backgroundPosition: 'center'
      };
    }
    return { backgroundColor: '#11100f' };
  });

  cleanTitle(title?: string): string {
    if (!title) return 'Sin título';
    return title.replace(/^["“]+|["”]+$/g, '').replace(/\s+/g, ' ').trim();
  }

  formatEditionNumber(n: number): string {
    return String(n).padStart(2, '0');
  }

  summarizeSpecs(photo: PhysicalPhotoItem): string {
    return (photo.customAttributes || [])
      .slice(0, 2)
      .map(a => a.value.trim())
      .join(' · ');
  }

  onSelectPhoto(photo: PhysicalPhotoItem) {
    this.storeService.openDetail(photo);
  }

  confirmDelete(photo: PhysicalPhotoItem) {
    if (confirm(`¿Estás segura de eliminar la obra física "${photo.title}"?`)) {
      this.storeService.deletePhoto(photo.id).subscribe({
        next: () => this.toastService.success('Obra física eliminada correctamente'),
        error: () => this.toastService.error('Error al eliminar la obra física')
      });
    }
  }
}

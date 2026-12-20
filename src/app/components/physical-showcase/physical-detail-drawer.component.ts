import { Component, EventEmitter, Input, Output, inject, signal, HostListener, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { PhysicalPhotoItem } from '../../models/physical-photo.model';
import { PhysicalStoreService } from '../../services/physical-store.service';
import { ToastService } from '../../services/toast.service';
import { MercadoPagoService } from '../../services/mercadopago.service';

@Component({
  selector: 'app-physical-detail-drawer',
  standalone: true,
  imports: [CommonModule],
  template: `
    @if (photo) {
      <!-- Backdrop Blur Overlay -->
      <div
        class="fixed inset-0 bg-[#050404]/80 backdrop-blur-sm z-[9988] transition-opacity duration-400"
        [ngClass]="isOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'"
        (click)="onClose()"
        aria-hidden="true"
      ></div>

      <!-- Luxury Gallery Acquisition Drawer (Right on Desktop, Tactile Bottom Sheet on Mobile) -->
      <aside
        role="dialog"
        aria-modal="true"
        [attr.aria-label]="'Adquirir obra ' + cleanTitle(photo.title)"
        data-lenis-prevent
        class="fixed z-[9990] transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] flex flex-col bg-[#0e0d0c] text-[#f2ede4] shadow-[0_0_80px_rgba(0,0,0,0.9)] border-[#f2ede4]/12
               inset-x-0 bottom-0 max-h-[92svh] border-t md:border-t-0 md:border-l
               md:top-0 md:bottom-0 md:right-0 md:left-auto md:w-full md:max-w-[540px] md:max-h-full"
        [ngClass]="isOpen ? 'translate-y-0 md:translate-x-0' : 'translate-y-full md:translate-x-full pointer-events-none'"
        [style.transform]="touchTranslateY ? 'translateY(' + touchTranslateY + 'px)' : ''"
        (touchstart)="onTouchStart($event)"
        (touchmove)="onTouchMove($event)"
        (touchend)="onTouchEnd()"
      >
        <!-- Mobile Drag Indicator -->
        <div class="md:hidden pt-3 pb-1 flex flex-col items-center justify-center shrink-0">
          <span class="w-10 h-1 bg-[#f2ede4]/25"></span>
        </div>

        <!-- Gallery Header -->
        <div class="px-6 py-4 flex items-center justify-between border-b border-[#f2ede4]/10 shrink-0">
          <span class="font-mono-meta text-[#c87d4b] flex items-center gap-2">
            <span class="w-1.5 h-1.5 rounded-full bg-[#c87d4b]"></span>
            <span>Adquisición de Obra · Fine Art</span>
          </span>

          <button
            type="button"
            (click)="onClose()"
            class="touch-target-48 w-11 h-11 flex items-center justify-center border border-[#f2ede4]/15 hover:border-[#c87d4b] hover:text-[#c87d4b] transition cursor-pointer"
            aria-label="Cerrar panel de obra"
          >
            <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.6" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <!-- Scrollable Gallery Body -->
        <div class="flex-1 overflow-y-auto px-6 sm:px-8 py-6 space-y-7">
          <!-- Uncropped Print Inside Darkroom Mat -->
          <div class="relative group bg-[#161412] p-5 sm:p-7 flex items-center justify-center">
            <img
              [src]="storeService.getImageUrl(photo.imageUrl, 1200)"
              [alt]="cleanTitle(photo.title)"
              (click)="openFullImageModal.set(true)"
              class="max-h-[38vh] w-auto object-contain shadow-[0_20px_60px_rgba(0,0,0,0.65)] cursor-zoom-in transition-transform duration-700 group-hover:scale-[1.02]"
            />

            <button
              type="button"
              (click)="openFullImageModal.set(true)"
              class="touch-target-48 absolute bottom-3 right-3 px-3 py-2 bg-[#0b0a09]/85 border border-[#f2ede4]/20 hover:border-[#c87d4b] text-[10px] font-mono uppercase tracking-[0.14em] text-[#f2ede4] transition cursor-pointer"
              title="Ampliar fotografía"
            >
              Ampliar ↗
            </button>
          </div>

          <!-- Title, Price & Quantity -->
          <div class="space-y-4 border-b border-[#f2ede4]/10 pb-6">
            <h2 class="font-display italic text-3xl sm:text-4xl font-light text-[#f2ede4] leading-tight">
              {{ cleanTitle(photo.title) }}
            </h2>

            <div class="flex items-end justify-between gap-4 pt-1">
              <div>
                <span class="font-mono-meta text-[#8f877b] block mb-1">Precio Unitario</span>
                <span class="font-display text-3xl sm:text-4xl text-[#f2ede4]">
                  {{ storeService.formatPrice(photo.price, photo.currency) }}
                </span>
              </div>

              <!-- Minimal Architectural Quantity Stepper (1 or 2) -->
              <div class="flex flex-col items-end">
                <span class="font-mono-meta text-[#8f877b] block mb-1.5">Ejemplares</span>
                <div class="inline-flex items-center border border-[#f2ede4]/20">
                  <button
                    type="button"
                    (click)="decreaseQuantity()"
                    [disabled]="quantity() <= 1 || photo.isSoldOut"
                    class="w-11 h-11 flex items-center justify-center hover:bg-[#f2ede4]/10 disabled:opacity-30 transition cursor-pointer text-base"
                    aria-label="Reducir cantidad"
                  >
                    −
                  </button>
                  <span class="w-10 text-center font-mono text-sm text-[#f2ede4]">
                    {{ quantity() }}
                  </span>
                  <button
                    type="button"
                    (click)="increaseQuantity()"
                    [disabled]="quantity() >= 2 || photo.isSoldOut"
                    class="w-11 h-11 flex items-center justify-center hover:bg-[#f2ede4]/10 disabled:opacity-30 transition cursor-pointer text-base"
                    aria-label="Aumentar cantidad"
                  >
                    +
                  </button>
                </div>
              </div>
            </div>

            @if (quantity() > 1) {
              <div class="pt-3 flex justify-between items-baseline text-sm border-t border-[#f2ede4]/10">
                <span class="font-mono-meta text-[#c7bfb3]">Total ({{ quantity() }} copias)</span>
                <span class="font-display text-2xl text-[#c87d4b]">
                  {{ storeService.formatPrice(totalPrice(), photo.currency) }}
                </span>
              </div>
            }
          </div>

          <!-- Technical Specifications Ledger -->
          <div class="space-y-3">
            <h3 class="font-mono-meta text-[#c87d4b]">Ficha Técnica de la Pieza</h3>
            @if (photo.customAttributes && photo.customAttributes.length > 0) {
              <dl class="divide-y divide-[#f2ede4]/10 border-y border-[#f2ede4]/10">
                @for (attr of photo.customAttributes; track attr.label) {
                  <div class="py-3 flex items-baseline justify-between gap-4">
                    <dt class="font-mono-meta text-[#8f877b]">{{ attr.label }}</dt>
                    <dd class="text-sm font-light text-[#f2ede4] text-right">{{ attr.value }}</dd>
                  </div>
                }
              </dl>
            } @else {
              <p class="text-xs text-[#8f877b] italic">Impresión fotográfica Fine Art de autor.</p>
            }
          </div>

          <!-- Archival Conservation Note -->
          <div class="p-4 border border-[#f2ede4]/12 bg-[#141210] space-y-1">
            <p class="font-mono-meta text-[#f2ede4]">Embalaje de Conservación</p>
            <p class="text-xs text-[#c7bfb3] leading-relaxed font-light">
              Protección rígida hermética preparada en estudio para preservar la integridad de la copia durante el traslado.
            </p>
          </div>
        </div>

        <!-- Fixed Acquisition Footer (100% Preserving Mercado Pago + WhatsApp Contracts) -->
        <div class="p-6 border-t border-[#f2ede4]/10 bg-[#0b0a09] shrink-0 space-y-3">
          @if (photo.isSoldOut) {
            <div class="p-4 border border-rose-500/30 bg-rose-500/10 text-center space-y-1">
              <span class="font-mono-meta text-rose-300 block">Edición Agotada</span>
              <span class="text-xs text-[#c7bfb3] block">Podés consultar disponibilidad de nuevas tiradas por WhatsApp.</span>
            </div>
          } @else {
            <button
              type="button"
              (click)="payWithMercadoPago()"
              [disabled]="isGeneratingPreference()"
              class="w-full min-h-[52px] px-6 py-3.5 bg-[#f2ede4] hover:bg-[#c87d4b] text-[#0b0a09] text-xs font-semibold uppercase tracking-[0.18em] transition-colors duration-300 flex items-center justify-center gap-3 cursor-pointer disabled:opacity-60"
            >
              @if (isGeneratingPreference()) {
                <svg class="animate-spin h-4 w-4" fill="none" viewBox="0 0 24 24">
                  <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                  <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                <span>Iniciando Mercado Pago...</span>
              } @else {
                <span>Mercado Pago · {{ storeService.formatPrice(totalPrice(), photo.currency) }}</span>
                <span aria-hidden="true">→</span>
              }
            </button>
          }

          <a
            [href]="storeService.getWhatsAppLink(photo, quantity())"
            target="_blank"
            rel="noopener noreferrer"
            class="w-full min-h-[48px] px-6 py-3 border border-[#f2ede4]/25 hover:border-[#c87d4b] text-[#f2ede4] hover:text-[#c87d4b] text-xs font-medium uppercase tracking-[0.18em] transition-colors duration-300 flex items-center justify-center gap-2 cursor-pointer"
          >
            <span>Coordinar por WhatsApp</span>
            <span aria-hidden="true">↗</span>
          </a>
        </div>
      </aside>

      <!-- Fullscreen Artwork Zoom Viewer -->
      @if (openFullImageModal()) {
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Vista ampliada de la obra"
          class="fixed inset-0 z-[10000] bg-[#060505]/97 flex items-center justify-center p-4 sm:p-10 animate-fadeIn"
          (click)="openFullImageModal.set(false)"
        >
          <button
            type="button"
            class="touch-target-48 fixed top-5 right-5 w-12 h-12 border border-[#f2ede4]/25 hover:border-[#c87d4b] text-[#f2ede4] hover:text-[#c87d4b] transition cursor-pointer"
            (click)="openFullImageModal.set(false)"
            aria-label="Cerrar vista ampliada"
          >
            ✕
          </button>
          <img
            [src]="storeService.getImageUrl(photo.imageUrl, 2000)"
            [alt]="cleanTitle(photo.title)"
            class="max-w-full max-h-[88svh] object-contain shadow-2xl"
            (click)="$event.stopPropagation()"
          />
        </div>
      }
    }
  `
})
export class PhysicalDetailDrawerComponent {
  @Input() photo: PhysicalPhotoItem | null = null;
  @Input() isOpen = false;
  @Output() close = new EventEmitter<void>();

  readonly storeService = inject(PhysicalStoreService);
  private readonly toastService = inject(ToastService);
  private readonly mercadoPagoService = inject(MercadoPagoService);

  readonly quantity = signal<number>(1);
  readonly isGeneratingPreference = signal<boolean>(false);
  readonly openFullImageModal = signal<boolean>(false);

  private touchStartY = 0;
  touchTranslateY = 0;

  readonly totalPrice = computed(() => {
    if (!this.photo) return 0;
    return this.photo.price * this.quantity();
  });

  cleanTitle(title?: string): string {
    if (!title) return 'Sin título';
    return title.replace(/^["“]+|["”]+$/g, '').replace(/\s+/g, ' ').trim();
  }

  @HostListener('window:keydown.escape')
  handleEscape() {
    if (this.openFullImageModal()) {
      this.openFullImageModal.set(false);
    } else if (this.isOpen) {
      this.onClose();
    }
  }

  increaseQuantity() {
    if (this.quantity() < 2) {
      this.quantity.update(q => q + 1);
    }
  }

  decreaseQuantity() {
    if (this.quantity() > 1) {
      this.quantity.update(q => q - 1);
    }
  }

  payWithMercadoPago() {
    if (!this.photo || this.photo.isSoldOut) return;

    if (this.photo.mercadoPagoUrl && this.photo.mercadoPagoUrl.trim().startsWith('http')) {
      window.open(this.photo.mercadoPagoUrl.trim(), '_blank');
      return;
    }

    this.isGeneratingPreference.set(true);
    this.storeService.createMercadoPagoPreference(this.photo.id, this.quantity()).subscribe({
      next: (res) => {
        this.isGeneratingPreference.set(false);
        const opened = this.mercadoPagoService.openCheckout(res);
        if (!opened) {
          this.toastService.error('No se pudo obtener el enlace de pago de Mercado Pago');
        }
      },
      error: (err) => {
        this.isGeneratingPreference.set(false);
        console.error('Error generando Checkout Pro:', err);
        this.toastService.info('Podés coordinar la compra directamente por WhatsApp usando el botón secundario.');
      }
    });
  }

  onClose() {
    this.touchTranslateY = 0;
    this.quantity.set(1);
    this.close.emit();
  }

  onTouchStart(e: TouchEvent) {
    if (window.innerWidth >= 768) return;
    this.touchStartY = e.touches[0].clientY;
  }

  onTouchMove(e: TouchEvent) {
    if (window.innerWidth >= 768) return;
    const deltaY = e.touches[0].clientY - this.touchStartY;
    if (deltaY > 0) {
      this.touchTranslateY = deltaY;
    }
  }

  onTouchEnd() {
    if (window.innerWidth >= 768) return;
    if (this.touchTranslateY > 80) {
      this.onClose();
    } else {
      this.touchTranslateY = 0;
    }
  }
}

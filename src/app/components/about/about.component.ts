import { Component, EventEmitter, Output, inject, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SiteContentService } from '../../services/site-content.service';
import { AuthService } from '../../services/auth.service';
import { ToastService } from '../../services/toast.service';
import { ScrollRevealDirective } from '../../directives/scroll-reveal.directive';
import { getContrastTheme, resolveEditorialBg } from '../../utils/color-contrast.util';

@Component({
  selector: 'app-about',
  standalone: true,
  imports: [CommonModule, ScrollRevealDirective],
  template: `
    <section
      id="about"
      class="py-24 sm:py-32 lg:py-40 relative transition-colors duration-500 overflow-x-clip"
      [style.backgroundColor]="resolvedBg()"
      [style.color]="theme().textPrimary"
    >
      <!-- Admin Draft Notification Banner -->
      @if (authService.isAdmin() && siteContentService.content().isSobreMiVisible === false) {
        <div class="max-w-[1480px] mx-auto px-5 sm:px-8 lg:px-12 mb-10">
          <div class="p-4 border border-amber-500/40 bg-amber-500/10 flex flex-col sm:flex-row items-center justify-between gap-3">
            <div class="text-xs">
              <strong class="uppercase tracking-wider text-amber-600">Borrador / Oculto al público:</strong>
              <span class="ml-1.5 opacity-80">Esta sección solo es visible para vos en modo edición.</span>
            </div>
            <button
              type="button"
              (click)="activateSection()"
              class="px-4 py-2 bg-amber-400 hover:bg-amber-300 text-black text-xs font-bold uppercase tracking-wider transition cursor-pointer"
            >
              Publicar Sección
            </button>
          </div>
        </div>
      }

      <div class="max-w-[1480px] mx-auto px-5 sm:px-8 lg:px-12">
        <!-- Chapter Header Bar & Admin Controls -->
        <div class="flex flex-wrap items-center justify-between gap-4 border-b pb-5 mb-14 sm:mb-20" [style.borderColor]="theme().borderColor">
          <div class="flex items-center gap-4">
            <span class="font-mono-meta text-[#c87d4b]">05 / La Artista</span>
            <span class="hidden sm:inline font-mono-meta" [style.color]="theme().textMuted">
              Entrevista Editorial · {{ siteContentService.content().contactLocation || 'Mar del Plata' }}
            </span>
          </div>

          @if (authService.isAdmin()) {
            <div class="flex items-center gap-2.5 flex-wrap">
              <div class="relative">
                <button
                  type="button"
                  (click)="showBgPicker.set(!showBgPicker())"
                  class="touch-target-48 inline-flex items-center gap-2 px-3.5 py-2 bg-white text-neutral-900 text-xs font-semibold border border-neutral-300 cursor-pointer"
                  title="Cambiar color de fondo de Sobre Mí"
                >
                  <span class="w-3.5 h-3.5 rounded-full border border-black/20" [style.backgroundColor]="resolvedBg()"></span>
                  <span>Fondo</span>
                </button>

                @if (showBgPicker()) {
                  <div class="fixed inset-0 z-40" (click)="showBgPicker.set(false)"></div>
                  <div class="absolute top-full right-0 mt-2 z-50 p-4 bg-white shadow-2xl border border-neutral-200 w-72 text-neutral-900 animate-fadeIn" (click)="$event.stopPropagation()">
                    <div class="flex items-center justify-between mb-3 pb-2 border-b border-neutral-100">
                      <span class="text-xs font-bold uppercase tracking-wider">Fondo: Sobre Mí</span>
                      <button type="button" (click)="showBgPicker.set(false)" class="text-neutral-400 hover:text-black cursor-pointer">✕</button>
                    </div>
                    <div class="grid grid-cols-6 gap-2 mb-3">
                      @for (color of colorPresets; track color) {
                        <button
                          type="button"
                          (click)="onSelectBg(color)"
                          class="w-8 h-8 border-2 transition cursor-pointer"
                          [ngClass]="resolvedBg() === color ? 'border-neutral-900 scale-105' : 'border-neutral-200'"
                          [style.backgroundColor]="color"
                          [title]="color"
                        ></button>
                      }
                    </div>
                    <div class="flex items-center gap-2">
                      <input type="color" [value]="resolvedBg()" (input)="onLiveBg($event)" (change)="onSaveBg($event)" class="w-9 h-9 p-0 border border-neutral-300 cursor-pointer bg-transparent" />
                      <input type="text" [value]="resolvedBg()" (change)="onSaveBgText($event)" placeholder="#faf7f2" class="flex-1 px-3 py-1.5 text-xs font-mono border border-neutral-300 uppercase" />
                    </div>
                  </div>
                }
              </div>

              <button
                type="button"
                (click)="editAbout.emit()"
                class="inline-flex items-center gap-2 bg-[#c87d4b] hover:bg-[#dfa074] text-[#0b0a09] px-4 py-2 text-xs font-semibold uppercase tracking-[0.14em] transition cursor-pointer min-h-[44px]"
              >
                <svg class="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
                </svg>
                <span>Editar Biografía</span>
              </button>
            </div>
          }
        </div>

        <!-- Monumental Art-Magazine Name Headline Spanning the Spread -->
        <div appScrollReveal="fade-up" class="mb-12 sm:mb-16 lg:mb-20">
          <h2
            class="editorial-title tracking-[-0.03em] break-words"
            style="font-size: clamp(2.6rem, 8vw, 7.6rem);"
            [style.color]="theme().textPrimary"
          >
            <span class="block">{{ nameParts().first }}</span>
            @if (nameParts().second) {
              <span class="block italic font-light sm:pl-[14%] lg:pl-[22%]">{{ nameParts().second }}</span>
            }
          </h2>
        </div>

        <!-- Asymmetric Editorial Magazine Spread -->
        <div class="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-10 items-start">
          <!-- Left: Crisp Unboxed Fine-Art Portrait + Layered Secondary Still -->
          <div class="lg:col-span-5 relative">
            <div appScrollReveal="curtain" class="relative w-full aspect-[3/4] overflow-hidden bg-[#141210] editorial-frame">
              <img
                [src]="siteContentService.getImageUrl(siteContentService.content().aboutImageUrl, 1100)"
                [alt]="siteContentService.content().aboutTitle || 'Julieta Marateo'"
                loading="lazy"
                decoding="async"
                class="w-full h-full object-cover object-center"
              />
            </div>

            <!-- Plate Archival Footnote -->
            <div class="mt-4 flex items-center justify-between font-mono text-[10px] tracking-[0.16em] uppercase" [style.color]="theme().textMuted">
              <span>Fig. 01 — Retrato de Autora</span>
              <span>{{ siteContentService.content().aboutSubtitle || 'Técnica en fotografía' }}</span>
            </div>

            <!-- Overlapping Atmospheric Fragment (Desktop Magazine Layering) -->
            <div
              appScrollReveal="fade-up"
              [revealDelay]="200"
              class="hidden xl:block absolute -bottom-14 -right-12 w-44 aspect-[4/3] overflow-hidden bg-[#141210] shadow-[0_24px_60px_rgba(11,10,9,0.22)] border-4"
              [style.borderColor]="resolvedBg()"
            >
              <img
                [src]="siteContentService.getImageUrl(siteContentService.content().storyBgUrl, 500)"
                alt="Detalle de archivo fotográfico"
                loading="lazy"
                decoding="async"
                class="w-full h-full object-cover"
              />
            </div>
          </div>

          <!-- Right: Interview Narrative, Pull-Quote Manifesto & Direct Channels -->
          <div class="lg:col-span-6 lg:col-start-7 flex flex-col justify-between lg:pt-8 space-y-10 sm:space-y-12">
            <!-- Discipline Tagline -->
            <div appScrollReveal="fade-up" [revealDelay]="60" class="space-y-2">
              <span class="font-mono-meta text-[#c87d4b] block">Especialidad &amp; Oficio</span>
              <p class="font-display text-2xl sm:text-3xl font-light" [style.color]="theme().textPrimary">
                {{ siteContentService.content().aboutSubtitle || 'Técnica en fotografía' }}
              </p>
            </div>

            <!-- Authentic Artist Biography -->
            <div
              appScrollReveal="fade-up"
              [revealDelay]="130"
              class="text-base sm:text-[1.08rem] leading-[1.85] font-light max-w-xl"
              [style.color]="theme().textSecondary"
            >
              <p>{{ siteContentService.content().aboutBio }}</p>
            </div>

            <!-- Editorial Pull-Quote Manifesto -->
            @if (siteContentService.content().aboutQuote) {
              <blockquote
                appScrollReveal="fade-up"
                [revealDelay]="200"
                class="border-l-2 border-[#c87d4b] pl-6 sm:pl-8 py-2"
              >
                <p
                  class="font-display italic font-light leading-[1.32]"
                  style="font-size: clamp(1.5rem, 2.7vw, 2.35rem);"
                  [style.color]="theme().textPrimary"
                >
                  “{{ siteContentService.content().aboutQuote }}”
                </p>
              </blockquote>
            }

            <!-- Practice Pillars (Authentic Process Details from Bio) -->
            <div
              appScrollReveal="fade-up"
              [revealDelay]="260"
              class="grid grid-cols-1 sm:grid-cols-3 gap-5 sm:gap-6 py-6 border-y"
              [style.borderColor]="theme().borderColor"
            >
              <div>
                <span class="font-mono text-[10px] tracking-[0.16em] uppercase block mb-1 text-[#c87d4b]">01</span>
                <span class="text-xs sm:text-sm font-medium" [style.color]="theme().textPrimary">Preproducción</span>
              </div>
              <div>
                <span class="font-mono text-[10px] tracking-[0.16em] uppercase block mb-1 text-[#c87d4b]">02</span>
                <span class="text-xs sm:text-sm font-medium" [style.color]="theme().textPrimary">Registro</span>
              </div>
              <div>
                <span class="font-mono text-[10px] tracking-[0.16em] uppercase block mb-1 text-[#c87d4b]">03</span>
                <span class="text-xs sm:text-sm font-medium" [style.color]="theme().textPrimary">Postproducción</span>
              </div>
            </div>

            <!-- Understated Architectural Direct Links (Zero Pills) -->
            <div appScrollReveal="fade-up" [revealDelay]="320" class="flex flex-wrap items-center gap-8 sm:gap-12">
              @if (siteContentService.content().instagramHandle) {
                <a
                  [href]="'https://instagram.com/' + cleanHandle(siteContentService.content().instagramHandle)"
                  target="_blank"
                  rel="noopener noreferrer"
                  class="editorial-link min-h-[44px] text-xs font-medium uppercase tracking-[0.18em] py-2 cursor-pointer"
                  [style.color]="theme().textPrimary"
                >
                  <span>Instagram · {{ siteContentService.content().instagramHandle }}</span>
                  <span aria-hidden="true">↗</span>
                </a>
              }

              @if (siteContentService.content().whatsappNumber || siteContentService.content().contactPhone) {
                <a
                  [href]="'https://wa.me/' + cleanPhone(siteContentService.content().whatsappNumber || siteContentService.content().contactPhone)"
                  target="_blank"
                  rel="noopener noreferrer"
                  class="editorial-link min-h-[44px] text-xs font-medium uppercase tracking-[0.18em] py-2 cursor-pointer"
                  [style.color]="theme().textPrimary"
                >
                  <span>WhatsApp Directo</span>
                  <span aria-hidden="true">↗</span>
                </a>
              }
            </div>
          </div>
        </div>
      </div>
    </section>
  `
})
export class AboutComponent {
  @Output() editAbout = new EventEmitter<void>();

  readonly siteContentService = inject(SiteContentService);
  readonly authService = inject(AuthService);
  private readonly toastService = inject(ToastService);

  readonly showBgPicker = signal<boolean>(false);
  readonly colorPresets = ['#faf7f2', '#f2ede4', '#e6dfd3', '#141210', '#0b0a09', '#1d3935'];

  readonly resolvedBg = computed(() =>
    resolveEditorialBg(this.siteContentService.content().sobreMiBgColor, '#faf7f2')
  );

  readonly theme = computed(() => getContrastTheme(this.resolvedBg()));

  readonly nameParts = computed(() => {
    const raw = (this.siteContentService.content().aboutTitle || 'Julieta Marateo').trim();
    const parts = raw.split(/\s+/);
    if (parts.length <= 1) return { first: raw, second: '' };
    return { first: parts[0], second: parts.slice(1).join(' ') };
  });

  onSelectBg(color: string) {
    this.siteContentService.updateContent({ sobreMiBgColor: color }).subscribe({
      next: () => {
        this.toastService.success(`Fondo de Sobre Mí actualizado a ${color}`);
      }
    });
  }

  onLiveBg(event: Event) {
    const input = event.target as HTMLInputElement;
    if (input && input.value) {
      this.siteContentService.content.update(curr => ({ ...curr, sobreMiBgColor: input.value }));
    }
  }

  onSaveBg(event: Event) {
    const input = event.target as HTMLInputElement;
    if (input && input.value) {
      this.onSelectBg(input.value);
    }
  }

  onSaveBgText(event: Event) {
    const input = event.target as HTMLInputElement;
    if (input && input.value.trim()) {
      let val = input.value.trim();
      if (!val.startsWith('#') && (val.length === 3 || val.length === 6)) val = '#' + val;
      this.onSelectBg(val);
    }
  }

  activateSection() {
    this.siteContentService.updateContent({ isSobreMiVisible: true }).subscribe({
      next: () => {
        this.toastService.success('Sección "Sobre Mí" activada y pública');
      }
    });
  }

  cleanHandle(handle?: string): string {
    if (!handle) return '';
    return handle.replace('@', '').trim();
  }

  cleanPhone(phone?: string): string {
    if (!phone) return '';
    return phone.replace(/[^0-9]/g, '');
  }
}

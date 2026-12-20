import { Component, EventEmitter, Output, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SiteContentService } from '../../services/site-content.service';
import { AuthService } from '../../services/auth.service';
import { MotionService } from '../../services/motion.service';

@Component({
  selector: 'app-footer',
  standalone: true,
  imports: [CommonModule],
  template: `
    <footer class="bg-[#0b0a09] text-[#f2ede4] pt-20 sm:pt-28 pb-10 border-t border-[#f2ede4]/10 relative overflow-x-clip">
      <!-- Admin Edit Button -->
      @if (authService.isAdmin()) {
        <div class="max-w-[1480px] mx-auto px-5 sm:px-8 lg:px-12 mb-8 flex justify-end">
          <button
            type="button"
            (click)="editFooter.emit()"
            class="inline-flex items-center gap-2 bg-[#c87d4b] hover:bg-[#dfa074] text-[#0b0a09] px-4 py-2 text-xs font-semibold uppercase tracking-[0.14em] transition cursor-pointer min-h-[44px]"
          >
            <svg class="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
            </svg>
            <span>Editar Colofón</span>
          </button>
        </div>
      }

      <div class="max-w-[1480px] mx-auto px-5 sm:px-8 lg:px-12">
        <!-- Upper Architectural Grid -->
        <div class="grid grid-cols-1 md:grid-cols-12 gap-12 lg:gap-10 pb-16 sm:pb-24 border-b border-[#f2ede4]/10">
          <!-- Column 1: Artist Manifesto & Coordinates -->
          <div class="md:col-span-5 space-y-5">
            <div class="flex items-center gap-3">
              <span class="font-mono-meta text-[#c87d4b]">Colofón · Archivo Fotográfico</span>
            </div>
            <p class="font-display text-2xl sm:text-3xl font-light leading-snug text-[#f2ede4]/90 max-w-md">
              {{ siteContentService.content().footerText || 'Registros fotográficos, dirección estética y ediciones físicas Fine Art desde Mar del Plata.' }}
            </p>
            <p class="font-mono text-[11px] tracking-[0.16em] uppercase text-[#8f877b]">
              {{ siteContentService.content().contactLocation || 'Mar del Plata, Argentina.' }} · 38°00'S 57°33'W
            </p>
          </div>

          <!-- Column 2: Chapter Navigation -->
          <div class="md:col-span-3 space-y-4">
            <span class="font-mono-meta text-[#8f877b] block">Índice</span>
            <nav class="flex flex-col items-start gap-2.5 text-sm text-[#c7bfb3]" aria-label="Navegación de pie de página">
              <a href="#home" (click)="scrollTo('home', $event)" class="editorial-link hover:text-[#f2ede4] py-0.5 cursor-pointer">
                {{ siteContentService.content().menuHome || 'Inicio' }}
              </a>
              <a href="#portfolio" (click)="scrollTo('portfolio', $event)" class="editorial-link hover:text-[#f2ede4] py-0.5 cursor-pointer">
                {{ siteContentService.content().menuPortfolio || 'Portfolio' }}
              </a>
              <a href="#physical-store" (click)="scrollTo('physical-store', $event)" class="editorial-link hover:text-[#f2ede4] py-0.5 cursor-pointer">
                Obras Físicas
              </a>
              <a href="#about" (click)="scrollTo('about', $event)" class="editorial-link hover:text-[#f2ede4] py-0.5 cursor-pointer">
                {{ siteContentService.content().menuAbout || 'Sobre mí' }}
              </a>
              <a href="#faq" (click)="scrollTo('faq', $event)" class="editorial-link hover:text-[#f2ede4] py-0.5 cursor-pointer">
                Preguntas Frecuentes
              </a>
              <a href="#contact" (click)="scrollTo('contact', $event)" class="editorial-link hover:text-[#f2ede4] py-0.5 cursor-pointer">
                {{ siteContentService.content().menuContact || 'Contacto' }}
              </a>
            </nav>
          </div>

          <!-- Column 3: Direct Channels & Back to Top -->
          <div class="md:col-span-4 flex flex-col justify-between gap-8">
            <div class="space-y-4">
              <span class="font-mono-meta text-[#8f877b] block">Canales Directos</span>
              <div class="flex flex-col items-start gap-2.5 text-sm text-[#c7bfb3]">
                <a
                  [href]="'mailto:' + (siteContentService.content().contactEmail || 'julietamarateo4@gmail.com')"
                  class="editorial-link hover:text-[#f2ede4] break-all py-0.5"
                >
                  {{ siteContentService.content().contactEmail || 'julietamarateo4@gmail.com' }}
                </a>
                @if (siteContentService.content().instagramHandle) {
                  <a
                    [href]="'https://instagram.com/' + cleanHandle(siteContentService.content().instagramHandle)"
                    target="_blank"
                    rel="noopener noreferrer"
                    class="editorial-link hover:text-[#f2ede4] py-0.5"
                  >
                    Instagram · {{ siteContentService.content().instagramHandle }} ↗
                  </a>
                }
                @if (siteContentService.content().whatsappNumber || siteContentService.content().contactPhone) {
                  <a
                    [href]="'https://wa.me/' + cleanPhone(siteContentService.content().whatsappNumber || siteContentService.content().contactPhone)"
                    target="_blank"
                    rel="noopener noreferrer"
                    class="editorial-link hover:text-[#f2ede4] py-0.5"
                  >
                    WhatsApp · {{ siteContentService.content().contactPhone || '+54 2281 311917' }} ↗
                  </a>
                }
              </div>
            </div>

            <!-- Sculptural Back-to-Top Control -->
            <div>
              <button
                type="button"
                (click)="scrollToTop()"
                data-cursor="SUBIR ↑"
                class="group inline-flex items-center gap-4 text-xs uppercase tracking-[0.18em] text-[#f2ede4]/80 hover:text-[#f2ede4] transition cursor-pointer min-h-[48px]"
                aria-label="Volver al inicio de la página"
              >
                <span class="w-11 h-11 rounded-full border border-[#f2ede4]/25 group-hover:border-[#c87d4b] group-hover:bg-[#c87d4b] group-hover:text-[#0b0a09] flex items-center justify-center transition-all duration-500">
                  <svg class="w-4 h-4 transition-transform duration-500 group-hover:-translate-y-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.6" d="M5 10l7-7m0 0l7 7m-7-7v18" />
                  </svg>
                </span>
                <span class="font-mono text-[11px]">Volver al inicio</span>
              </button>
            </div>
          </div>
        </div>

        <!-- Monumental Editorial Signature Wordmark -->
        <div class="py-10 sm:py-14 border-b border-[#f2ede4]/10 select-none overflow-hidden">
          <p
            class="font-display font-light text-center uppercase tracking-[0.06em] leading-[0.88] text-[#f2ede4]/92 break-words"
            style="font-size: clamp(2rem, 8.8vw, 9.2rem);"
          >
            {{ siteContentService.content().brandName || 'Julieta Marateo' }}
          </p>
        </div>

        <!-- Bottom Quiet Legal / Studio Row -->
        <div class="pt-7 flex flex-col sm:flex-row items-center justify-between gap-4 font-mono text-[10px] tracking-[0.14em] uppercase text-[#8f877b]">
          <span>{{ siteContentService.content().copyrightText || '© 2026 Julieta Marateo. Todos los derechos reservados.' }}</span>

          <div class="flex items-center gap-4">
            <button
              type="button"
              (click)="toggleLogin.emit()"
              class="hover:text-[#f2ede4] transition underline underline-offset-4 cursor-pointer min-h-[44px] inline-flex items-center"
            >
              {{ authService.isAdmin() ? 'Panel Estudio Activo' : 'Acceso Administrador' }}
            </button>
            <span aria-hidden="true">·</span>
            <span>Fotografía de Autor</span>
          </div>
        </div>
      </div>
    </footer>
  `
})
export class FooterComponent {
  @Output() editFooter = new EventEmitter<void>();
  @Output() toggleLogin = new EventEmitter<void>();

  readonly siteContentService = inject(SiteContentService);
  readonly authService = inject(AuthService);
  private readonly motionService = inject(MotionService);

  scrollTo(id: string, event: Event) {
    event.preventDefault();
    const el = document.getElementById(id);
    if (el) {
      this.motionService.scrollTo(el, 0);
    }
  }

  scrollToTop() {
    this.motionService.scrollTo(0);
  }

  cleanHandle(handle?: string): string {
    return (handle || '').replace('@', '').trim();
  }

  cleanPhone(phone?: string): string {
    return (phone || '').replace(/\D/g, '');
  }
}

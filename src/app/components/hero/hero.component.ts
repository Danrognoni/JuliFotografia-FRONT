import {
  Component,
  ElementRef,
  EventEmitter,
  NgZone,
  OnDestroy,
  Output,
  PLATFORM_ID,
  ViewChild,
  afterNextRender,
  computed,
  inject
} from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SiteContentService } from '../../services/site-content.service';
import { AuthService } from '../../services/auth.service';
import { MotionService } from '../../services/motion.service';

@Component({
  selector: 'app-hero',
  standalone: true,
  imports: [CommonModule],
  template: `
    <section
      #heroSection
      id="home"
      class="relative w-full min-h-[100svh] bg-[#0b0a09] text-[#f2ede4] flex flex-col justify-between overflow-x-clip"
    >
      <!-- Full-Bleed Photographic Canvas (Preserves True Color & Clarity) -->
      <div
        #heroMediaFrame
        class="absolute inset-0 z-0 overflow-hidden will-change-transform"
      >
        <img
          #heroImg
          [src]="siteContentService.getImageUrl(siteContentService.content().heroBgUrl, 1800)"
          [srcset]="heroSrcSet()"
          sizes="100vw"
          [alt]="(siteContentService.content().brandName || 'Julieta Marateo') + ' — ' + (siteContentService.content().heroTitle || 'Naturaleza sin filtro')"
          fetchpriority="high"
          decoding="sync"
          class="w-full h-full object-cover object-center hero-ambient-drift will-change-transform"
        />

        <!-- Localized Edge Vignettes ONLY (Never darkens the centerpiece photography) -->
        <div
          class="absolute inset-x-0 top-0 h-52 pointer-events-none"
          style="background: linear-gradient(to bottom, rgba(11,10,9,0.82) 0%, rgba(11,10,9,0.44) 55%, rgba(11,10,9,0) 100%);"
          aria-hidden="true"
        ></div>
        <div
          class="hidden lg:block absolute inset-y-0 right-0 w-20 pointer-events-none"
          style="background: linear-gradient(to left, rgba(11,10,9,0.62) 0%, rgba(11,10,9,0) 100%);"
          aria-hidden="true"
        ></div>
        <div
          class="absolute inset-x-0 bottom-0 h-[54%] pointer-events-none"
          style="background: linear-gradient(to top, rgba(11,10,9,0.9) 0%, rgba(11,10,9,0.48) 46%, rgba(11,10,9,0) 100%);"
          aria-hidden="true"
        ></div>
      </div>

      <!-- Subtle Editorial Architectural Hairlines -->
      <div class="hidden lg:block absolute inset-y-0 right-12 z-10 w-[1px] bg-[#f2ede4]/12 pointer-events-none" aria-hidden="true"></div>

      <!-- Vertical Margin Coordinates (Desktop Art Direction) -->
      <div
        class="hidden lg:flex absolute right-4 top-1/2 -translate-y-1/2 z-20 flex-col items-center gap-6 pointer-events-none select-none"
        aria-hidden="true"
      >
        <span
          class="font-mono text-[9px] tracking-[0.26em] uppercase text-[#f2ede4]/90 [text-shadow:0_1px_10px_rgba(0,0,0,0.85)]"
          style="writing-mode: vertical-rl; transform: rotate(180deg);"
        >
          Archivo Fotográfico · Mar del Plata · 38°00'S 57°33'W
        </span>
        <span class="w-[1px] h-10 bg-[#c87d4b]"></span>
      </div>

      <!-- Admin In-Situ Edit Trigger -->
      @if (authService.isAdmin()) {
        <div class="absolute top-24 sm:top-28 right-5 sm:right-16 z-30">
          <button
            type="button"
            (click)="editHero.emit()"
            class="inline-flex items-center gap-2 bg-[#c87d4b] hover:bg-[#dfa074] text-[#0b0a09] px-4 py-2.5 text-xs font-semibold uppercase tracking-[0.14em] shadow-xl transition cursor-pointer min-h-[44px]"
          >
            <svg class="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
            </svg>
            <span>Editar Portada</span>
          </button>
        </div>
      }

      <!-- Top Spacer beneath Fixed Header -->
      <div class="relative z-10 pt-24 sm:pt-28 px-5 sm:px-8 lg:px-12 max-w-[1480px] w-full mx-auto">
        <div class="flex items-center justify-between border-t border-[#f2ede4]/25 pt-4">
          <span class="font-mono-meta text-[#f2ede4]/95 [text-shadow:0_1px_12px_rgba(0,0,0,0.8)] flex items-center gap-2.5">
            <span class="w-1.5 h-1.5 rounded-full bg-[#c87d4b]"></span>
            <span>01 / La Mirada Detrás de la Imagen</span>
          </span>
          <span class="hidden sm:inline font-mono-meta text-[#f2ede4]/85 [text-shadow:0_1px_12px_rgba(0,0,0,0.8)]">
            Edición 2026
          </span>
        </div>
      </div>

      <!-- Bottom Asymmetric Editorial Statement Composition -->
      <div
        #heroContent
        class="relative z-20 mt-auto pb-8 sm:pb-12 lg:pb-14 px-5 sm:px-8 lg:px-12 lg:pr-20 max-w-[1480px] w-full mx-auto will-change-transform"
      >
        <div class="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-end">
          <!-- Monumental Split Display Headline (Left-Anchored & Expressive) -->
          <div class="lg:col-span-8">
            <h1 class="editorial-title text-[#f2ede4] select-none" style="font-size: var(--text-monumental);">
              <span class="block overflow-hidden pb-1">
                <span #headlineLine1 class="block will-change-transform">
                  {{ headlineParts().first }}
                </span>
              </span>
              @if (headlineParts().second) {
                <span class="block overflow-hidden pb-2 sm:pl-[8%] lg:pl-[12%]">
                  <span #headlineLine2 class="block italic font-light text-[#f2ede4]/95 will-change-transform">
                    {{ headlineParts().second }}
                  </span>
                </span>
              }
            </h1>
          </div>

          <!-- Right Asymmetric Manifesto + Architectural CTA + Scroll Indicator -->
          <div class="lg:col-span-4 flex flex-col items-start lg:items-end justify-end gap-6 sm:gap-7 pb-1">
            <div class="w-full lg:max-w-xs lg:text-right space-y-3 border-t border-[#f2ede4]/20 pt-5">
              <p class="font-mono-meta text-[#c87d4b]">
                {{ siteContentService.content().brandTagline || 'Fotógrafa' }} · {{ siteContentService.content().contactLocation || 'Mar del Plata' }}
              </p>
              <p class="text-sm sm:text-base font-light text-[#f2ede4]/90 leading-relaxed">
                {{ siteContentService.content().heroSubtitle || 'Registros vívidos' }}
              </p>
            </div>

            <div class="w-full lg:w-auto flex items-center justify-between lg:justify-end gap-6">
              <!-- Bespoke Architectural CTA (Zero generic pill) -->
              <a
                href="#portfolio"
                (click)="scrollToPortfolio($event)"
                data-cursor="EXPLORAR"
                class="group inline-flex items-center gap-4 text-xs sm:text-[13px] font-medium uppercase tracking-[0.18em] text-[#f2ede4] min-h-[48px] py-2 cursor-pointer"
              >
                <span class="border-b border-[#f2ede4]/40 group-hover:border-[#c87d4b] pb-1 transition-colors duration-300">
                  {{ siteContentService.content().heroButtonText || 'Explorar proyectos' }}
                </span>
                <span class="w-11 h-11 rounded-full border border-[#f2ede4]/35 group-hover:border-[#c87d4b] group-hover:bg-[#c87d4b] group-hover:text-[#0b0a09] flex items-center justify-center transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]">
                  <svg class="w-4 h-4 transition-transform duration-500 group-hover:translate-y-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.6" d="M19 14l-7 7m0 0l-7-7m7 7V3" />
                  </svg>
                </span>
              </a>

              <!-- Original Hairline Scroll Pulse -->
              <a
                href="#portfolio"
                (click)="scrollToPortfolio($event)"
                aria-label="Desplazar al portfolio fotográfico"
                class="hidden sm:flex flex-col items-center gap-2 text-[#f2ede4]/55 hover:text-[#f2ede4] transition cursor-pointer"
              >
                <span class="w-[1px] h-10 bg-[#f2ede4]/25 relative overflow-hidden">
                  <span class="absolute inset-0 bg-[#c87d4b] scroll-hairline-anim"></span>
                </span>
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  `
})
export class HeroComponent implements OnDestroy {
  @Output() editHero = new EventEmitter<void>();

  @ViewChild('heroSection') heroSection?: ElementRef<HTMLElement>;
  @ViewChild('heroMediaFrame') heroMediaFrame?: ElementRef<HTMLElement>;
  @ViewChild('heroImg') heroImg?: ElementRef<HTMLImageElement>;
  @ViewChild('heroContent') heroContent?: ElementRef<HTMLElement>;
  @ViewChild('headlineLine1') headlineLine1?: ElementRef<HTMLElement>;
  @ViewChild('headlineLine2') headlineLine2?: ElementRef<HTMLElement>;

  readonly siteContentService = inject(SiteContentService);
  readonly authService = inject(AuthService);
  private readonly motionService = inject(MotionService);
  private readonly platformId = inject(PLATFORM_ID);
  private readonly ngZone = inject(NgZone);

  private ctx?: gsap.Context;

  readonly headlineParts = computed(() => {
    const raw = (this.siteContentService.content().heroTitle || 'Naturaleza sin filtro').trim();
    const words = raw.split(/\s+/);
    if (words.length <= 1) {
      return { first: raw, second: '' };
    }
    const splitAt = Math.ceil(words.length / 2);
    return {
      first: words.slice(0, splitAt).join(' '),
      second: words.slice(splitAt).join(' ')
    };
  });

  readonly heroSrcSet = computed(() => {
    const raw = this.siteContentService.content().heroBgUrl;
    if (!raw || !raw.includes('res.cloudinary.com')) return '';
    return [640, 1024, 1600, 2200]
      .map(w => `${this.siteContentService.getImageUrl(raw, w)} ${w}w`)
      .join(', ');
  });

  constructor() {
    afterNextRender(() => {
      if (!isPlatformBrowser(this.platformId)) return;
      const prefersReduced =
        typeof window.matchMedia === 'function' &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (prefersReduced) return;

      gsap.registerPlugin(ScrollTrigger);

      this.ngZone.runOutsideAngular(() => {
        const section = this.heroSection?.nativeElement;
        if (!section) return;

        this.ctx = gsap.context(() => {
          // 1. Progressive Typographic Entrance (Instant & Refined — never delays LCP)
          const lines = [this.headlineLine1?.nativeElement, this.headlineLine2?.nativeElement].filter(Boolean);
          if (lines.length) {
            gsap.from(lines, {
              yPercent: 105,
              opacity: 0,
              duration: 1.15,
              stagger: 0.14,
              ease: 'power4.out',
              clearProps: 'transform,opacity'
            });
          }

          // 2. Signature Moment #1: Cinematographic Hero -> Portfolio Aperture Transition
          if (this.heroMediaFrame?.nativeElement) {
            gsap.to(this.heroMediaFrame.nativeElement, {
              clipPath: 'inset(0% 3.5% 4% 3.5%)',
              yPercent: 6,
              ease: 'none',
              scrollTrigger: {
                trigger: section,
                start: 'top top',
                end: 'bottom top',
                scrub: 0.6
              }
            });
          }

          if (this.heroContent?.nativeElement) {
            gsap.to(this.heroContent.nativeElement, {
              yPercent: -14,
              opacity: 0.18,
              ease: 'none',
              scrollTrigger: {
                trigger: section,
                start: 'top top',
                end: 'bottom 25%',
                scrub: 0.5
              }
            });
          }
        }, section);
      });
    });
  }

  scrollToPortfolio(event: Event): void {
    event.preventDefault();
    const target = document.getElementById('portfolio');
    if (target) {
      this.motionService.scrollTo(target, 0);
    }
  }

  ngOnDestroy(): void {
    this.ctx?.revert();
  }
}

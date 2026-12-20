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
  inject
} from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SiteContentService } from '../../services/site-content.service';
import { AuthService } from '../../services/auth.service';
import { MotionService } from '../../services/motion.service';

@Component({
  selector: 'app-story-card',
  standalone: true,
  imports: [CommonModule],
  template: `
    <section
      #storySection
      id="story"
      class="relative w-full min-h-[92svh] lg:min-h-[110svh] bg-[#0b0a09] text-[#f2ede4] flex items-center justify-center overflow-x-clip py-24 sm:py-32"
    >
      <!-- Nocturnal Atmospheric Backdrop with Scrubbed Parallax -->
      <div class="absolute inset-0 z-0 overflow-hidden pointer-events-none">
        <img
          #storyBg
          [src]="siteContentService.getImageUrl(siteContentService.content().storyBgUrl, 1600)"
          alt="Atmósfera nocturna — Julieta Marateo"
          loading="lazy"
          decoding="async"
          class="w-full h-[124%] -mt-[12%] object-cover object-center opacity-55 will-change-transform"
        />
        <!-- Deep Darkroom Framing & Warm Tungsten Radial Glow matching Julieta's portrait -->
        <div
          class="absolute inset-0"
          style="background: radial-gradient(circle at 50% 48%, rgba(200,125,75,0.16) 0%, rgba(11,10,9,0.52) 48%, rgba(11,10,9,0.94) 100%);"
        ></div>
        <div
          class="absolute inset-x-0 top-0 h-32"
          style="background: linear-gradient(to bottom, #0b0a09 0%, transparent 100%);"
        ></div>
        <div
          class="absolute inset-x-0 bottom-0 h-36"
          style="background: linear-gradient(to top, #0b0a09 0%, transparent 100%);"
        ></div>
      </div>

      <!-- Admin In-Situ Edit Trigger -->
      @if (authService.isAdmin()) {
        <div class="absolute top-8 right-5 sm:right-10 z-30">
          <button
            type="button"
            (click)="editStory.emit()"
            class="inline-flex items-center gap-2 bg-[#c87d4b] hover:bg-[#dfa074] text-[#0b0a09] px-4 py-2 text-xs font-semibold uppercase tracking-[0.14em] shadow-lg transition cursor-pointer min-h-[44px]"
          >
            <svg class="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
            </svg>
            <span>Editar Detrás del Lente</span>
          </button>
        </div>
      }

      <!-- Cinema-Title Darkroom Composition -->
      <div class="relative z-10 max-w-[1480px] mx-auto px-5 sm:px-8 lg:px-12 w-full">
        <!-- Chapter Marker -->
        <div class="flex items-center justify-between mb-12 sm:mb-16 border-b border-[#f2ede4]/12 pb-4">
          <span class="font-mono-meta text-[#c87d4b]">03 / Interludio · Cuarto Oscuro</span>
          <span class="font-mono-meta text-[#8f877b] hidden sm:inline">Autorretrato &amp; Visión</span>
        </div>

        <!-- Layered Split Typography + Expanding Portrait Stage -->
        <div class="relative flex flex-col items-center justify-center py-6 sm:py-10">
          <!-- Monumental Split Titles behind/flanking the Portrait on Desktop -->
          <div class="w-full grid grid-cols-1 lg:grid-cols-12 items-center gap-8 lg:gap-4">
            <!-- Left Cinema Title (Top-left on mobile, left of portrait on desktop) -->
            <div #leftTitle class="lg:col-span-4 text-left lg:text-right order-1 will-change-transform">
              <span class="font-mono-meta text-[#8f877b] block mb-2 lg:mb-3">Capítulo</span>
              <h2
                class="font-display font-light text-[#f2ede4] leading-[0.94] tracking-[-0.02em]"
                style="font-size: clamp(2.5rem, 6vw, 5.75rem);"
              >
                {{ siteContentService.content().storyKickerLeft || 'Detrás' }}
              </h2>
            </div>

            <!-- Expanding Fine-Art Portrait Plate (Zero card box) -->
            <div class="lg:col-span-4 order-2 flex flex-col items-center">
              <div
                #portraitPlate
                class="relative w-full max-w-[330px] sm:max-w-[380px] lg:max-w-[430px] aspect-[4/5] overflow-hidden bg-[#141210] shadow-[0_32px_90px_rgba(0,0,0,0.75)] will-change-transform"
              >
                <img
                  [src]="siteContentService.getImageUrl(siteContentService.content().storyPortraitUrl, 1000)"
                  alt="Julieta Marateo — Detrás del lente"
                  loading="lazy"
                  decoding="async"
                  class="w-full h-full object-cover object-top"
                />
                <!-- Subtle Warm Hairline Inner Frame -->
                <div class="absolute inset-3 border border-[#f2ede4]/15 pointer-events-none" aria-hidden="true"></div>
              </div>
            </div>

            <!-- Right Cinema Title -->
            <div #rightTitle class="lg:col-span-4 text-right lg:text-left order-3 will-change-transform">
              <h2
                class="font-display italic font-light text-[#f2ede4] leading-[0.94] tracking-[-0.02em]"
                style="font-size: clamp(2.5rem, 6vw, 5.75rem);"
              >
                {{ siteContentService.content().storyKickerRight || 'del lente' }}
              </h2>
              <p class="mt-4 text-xs sm:text-sm text-[#c7bfb3] max-w-xs ml-auto lg:ml-0 leading-relaxed">
                {{ siteContentService.content().brandName || 'Julieta Marateo' }} — {{ siteContentService.content().aboutSubtitle || 'Técnica en fotografía' }}
              </p>
            </div>
          </div>

          <!-- Editorial Action Below Stage -->
          <div class="mt-12 sm:mt-16 flex flex-col sm:flex-row items-center gap-6">
            <a
              href="#about"
              (click)="scrollToAbout($event)"
              data-cursor="CONOCER"
              class="group inline-flex items-center gap-4 px-7 py-3.5 min-h-[48px] border border-[#f2ede4]/25 hover:border-[#c87d4b] hover:bg-[#c87d4b] text-[#f2ede4] hover:text-[#0b0a09] text-xs font-medium uppercase tracking-[0.2em] transition-all duration-500 cursor-pointer"
            >
              <span>{{ siteContentService.content().storyButtonText || 'Sobre mí' }}</span>
              <span class="transition-transform duration-300 group-hover:translate-x-1">→</span>
            </a>
          </div>
        </div>
      </div>
    </section>
  `
})
export class StoryCardComponent implements OnDestroy {
  @Output() editStory = new EventEmitter<void>();

  @ViewChild('storySection') storySection?: ElementRef<HTMLElement>;
  @ViewChild('storyBg') storyBg?: ElementRef<HTMLImageElement>;
  @ViewChild('portraitPlate') portraitPlate?: ElementRef<HTMLElement>;
  @ViewChild('leftTitle') leftTitle?: ElementRef<HTMLElement>;
  @ViewChild('rightTitle') rightTitle?: ElementRef<HTMLElement>;

  readonly siteContentService = inject(SiteContentService);
  readonly authService = inject(AuthService);
  private readonly motionService = inject(MotionService);
  private readonly platformId = inject(PLATFORM_ID);
  private readonly ngZone = inject(NgZone);

  private ctx?: gsap.Context;

  constructor() {
    afterNextRender(() => {
      if (!isPlatformBrowser(this.platformId)) return;
      const prefersReduced =
        typeof window.matchMedia === 'function' &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (prefersReduced) return;

      gsap.registerPlugin(ScrollTrigger);

      this.ngZone.runOutsideAngular(() => {
        const section = this.storySection?.nativeElement;
        if (!section) return;

        this.ctx = gsap.context(() => {
          // Backdrop counter-parallax
          if (this.storyBg?.nativeElement) {
            gsap.to(this.storyBg.nativeElement, {
              yPercent: 14,
              ease: 'none',
              scrollTrigger: {
                trigger: section,
                start: 'top bottom',
                end: 'bottom top',
                scrub: 0.7
              }
            });
          }

          // Signature Moment #2: Expanding Darkroom Portrait Plate
          if (this.portraitPlate?.nativeElement) {
            gsap.fromTo(
              this.portraitPlate.nativeElement,
              { scale: 0.88, yPercent: 6 },
              {
                scale: 1.04,
                yPercent: -4,
                ease: 'none',
                scrollTrigger: {
                  trigger: section,
                  start: 'top 85%',
                  end: 'bottom 15%',
                  scrub: 0.65
                }
              }
            );
          }

          // Desktop split typography parallax separation
          const mm = gsap.matchMedia();
          mm.add('(min-width: 1024px)', () => {
            if (this.leftTitle?.nativeElement) {
              gsap.fromTo(
                this.leftTitle.nativeElement,
                { xPercent: 12 },
                {
                  xPercent: -6,
                  ease: 'none',
                  scrollTrigger: {
                    trigger: section,
                    start: 'top bottom',
                    end: 'bottom top',
                    scrub: 0.7
                  }
                }
              );
            }
            if (this.rightTitle?.nativeElement) {
              gsap.fromTo(
                this.rightTitle.nativeElement,
                { xPercent: -12 },
                {
                  xPercent: 6,
                  ease: 'none',
                  scrollTrigger: {
                    trigger: section,
                    start: 'top bottom',
                    end: 'bottom top',
                    scrub: 0.7
                  }
                }
              );
            }
          });
        }, section);
      });
    });
  }

  scrollToAbout(event: Event): void {
    event.preventDefault();
    const target = document.getElementById('about');
    if (target) {
      this.motionService.scrollTo(target, 0);
    }
  }

  ngOnDestroy(): void {
    this.ctx?.revert();
  }
}

import { Component, inject, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SiteContentService } from '../../services/site-content.service';
import { AuthService } from '../../services/auth.service';
import { ToastService } from '../../services/toast.service';
import { MotionService } from '../../services/motion.service';
import { ScrollRevealDirective } from '../../directives/scroll-reveal.directive';
import { getContrastTheme, resolveEditorialBg } from '../../utils/color-contrast.util';

export interface FaqItem {
  id: string;
  number: string;
  question: string;
  category: string;
  answerSummary?: string;
  servicesList?: { title: string; desc: string }[];
  answerDetails?: string[];
  hasCta?: boolean;
}

@Component({
  selector: 'app-faq',
  standalone: true,
  imports: [CommonModule, ScrollRevealDirective],
  template: `
    <section
      id="faq"
      class="py-24 sm:py-32 lg:py-36 border-t relative transition-colors duration-500"
      [style.backgroundColor]="resolvedBg()"
      [style.borderColor]="theme().borderColor"
      [style.color]="theme().textPrimary"
    >
      <!-- Admin Draft Notification Banner -->
      @if (authService.isAdmin() && siteContentService.content().isFaqVisible === false) {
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
        <!-- Chapter Header Bar & Admin BG Picker -->
        <div class="flex flex-wrap items-center justify-between gap-4 border-b pb-5 mb-14 sm:mb-20" [style.borderColor]="theme().borderColor">
          <span class="font-mono-meta text-[#c87d4b]">06 / Proceso &amp; Consultas</span>

          @if (authService.isAdmin()) {
            <div class="relative">
              <button
                type="button"
                (click)="showBgPicker.set(!showBgPicker())"
                class="touch-target-48 inline-flex items-center gap-2 px-3.5 py-2 bg-white text-neutral-900 text-xs font-semibold border border-neutral-300 cursor-pointer"
                title="Cambiar color de fondo de FAQ"
              >
                <span class="w-3.5 h-3.5 rounded-full border border-black/20" [style.backgroundColor]="resolvedBg()"></span>
                <span>Fondo FAQ</span>
              </button>

              @if (showBgPicker()) {
                <div class="fixed inset-0 z-40" (click)="showBgPicker.set(false)"></div>
                <div class="absolute top-full right-0 mt-2 z-50 p-4 bg-white shadow-2xl border border-neutral-200 w-72 text-neutral-900 animate-fadeIn" (click)="$event.stopPropagation()">
                  <div class="flex items-center justify-between mb-3 pb-2 border-b border-neutral-100">
                    <span class="text-xs font-bold uppercase tracking-wider">Fondo: FAQ</span>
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
                    <input type="text" [value]="resolvedBg()" (change)="onSaveBgText($event)" placeholder="#f2ede4" class="flex-1 px-3 py-1.5 text-xs font-mono border border-neutral-300 uppercase" />
                  </div>
                </div>
              }
            </div>
          }
        </div>

        <!-- Asymmetric Two-Column Editorial Spread (Sticky Left, Open Hairline Accordion Right) -->
        <div class="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-12 items-start">
          <!-- Left Sticky Editorial Lead -->
          <div class="lg:col-span-4 lg:sticky lg:top-28 self-start space-y-6">
            <div appScrollReveal="fade-up">
              <h2
                class="editorial-title"
                style="font-size: var(--text-chapter);"
                [style.color]="theme().textPrimary"
              >
                Preguntas <span class="italic block">Frecuentes</span>
              </h2>
              <p class="mt-5 text-sm sm:text-base leading-relaxed font-light max-w-sm" [style.color]="theme().textSecondary">
                Todo lo que necesitás saber antes de coordinar tu sesión, producción editorial o cobertura fotográfica.
              </p>
            </div>

            <!-- Quiet Direct Contact Prompt Integrated into Left Rail -->
            <div
              appScrollReveal="fade-up"
              [revealDelay]="140"
              class="pt-6 border-t space-y-4"
              [style.borderColor]="theme().borderColor"
            >
              <p class="font-mono-meta" [style.color]="theme().textMuted">¿Proyecto a medida?</p>
              <div class="flex flex-wrap items-center gap-5">
                <a
                  href="#contact"
                  (click)="scrollToContact($event)"
                  class="editorial-link text-xs font-medium uppercase tracking-[0.16em] py-1.5 min-h-[44px] cursor-pointer"
                  [style.color]="theme().textPrimary"
                >
                  <span>Formulario</span>
                  <span aria-hidden="true">↓</span>
                </a>
                <a
                  [href]="whatsappUrl()"
                  target="_blank"
                  rel="noopener noreferrer"
                  class="editorial-link text-xs font-medium uppercase tracking-[0.16em] text-[#c87d4b] py-1.5 min-h-[44px]"
                >
                  <span>WhatsApp Directo</span>
                  <span aria-hidden="true">↗</span>
                </a>
              </div>
            </div>
          </div>

          <!-- Right: Open Architectural Hairline Rows (Zero White Cards) -->
          <div
            appScrollReveal="fade-up"
            [revealDelay]="100"
            class="lg:col-span-7 lg:col-start-6 border-t"
            [style.borderColor]="theme().borderColor"
          >
            @for (item of faqItems; track item.id; let idx = $index) {
              <div
                class="border-b transition-colors duration-300"
                [style.borderColor]="openIndex() === idx ? '#c87d4b' : theme().borderColor"
              >
                <button
                  type="button"
                  (click)="toggle(idx)"
                  [attr.aria-expanded]="openIndex() === idx"
                  [attr.aria-controls]="'faq-answer-' + item.id"
                  class="w-full text-left py-7 sm:py-8 flex items-start justify-between gap-6 cursor-pointer group"
                >
                  <div class="flex items-baseline gap-5 sm:gap-8 min-w-0">
                    <span
                      class="font-display italic text-2xl sm:text-3xl shrink-0 transition-colors duration-300"
                      [style.color]="openIndex() === idx ? '#c87d4b' : theme().textMuted"
                    >
                      {{ item.number }}
                    </span>
                    <div class="min-w-0">
                      <span class="font-mono-meta block mb-1.5" [style.color]="theme().textMuted">
                        {{ item.category }}
                      </span>
                      <h3
                        class="font-display text-xl sm:text-2xl md:text-[1.75rem] leading-snug font-normal transition-colors duration-300"
                        [style.color]="theme().textPrimary"
                      >
                        {{ item.question }}
                      </h3>
                    </div>
                  </div>

                  <!-- Minimal Geometric + / × Rotational Indicator -->
                  <span
                    class="touch-target-48 shrink-0 w-11 h-11 rounded-full border flex items-center justify-center transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] mt-1"
                    [ngClass]="openIndex() === idx ? 'rotate-45 border-[#c87d4b] bg-[#c87d4b] text-[#0b0a09]' : 'group-hover:border-[#c87d4b]'"
                    [style.borderColor]="openIndex() === idx ? '#c87d4b' : theme().borderColor"
                    aria-hidden="true"
                  >
                    <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.6" d="M12 5v14m-7-7h14" />
                    </svg>
                  </span>
                </button>

                <!-- Fluid CSS Grid Expand -->
                <div
                  [id]="'faq-answer-' + item.id"
                  role="region"
                  [attr.aria-hidden]="openIndex() !== idx"
                  class="grid transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]"
                  [ngClass]="openIndex() === idx ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0 pointer-events-none'"
                >
                  <div class="overflow-hidden">
                    <div class="pb-8 sm:pb-10 pl-0 sm:pl-14 pr-2 sm:pr-8 space-y-5 text-sm sm:text-base leading-relaxed font-light" [style.color]="theme().textSecondary">
                      @if (item.servicesList) {
                        <p class="font-normal" [style.color]="theme().textPrimary">
                          Detalle de coberturas y especialidades fotográficas disponibles:
                        </p>
                        <div class="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-5 pt-2">
                          @for (service of item.servicesList; track service.title) {
                            <div class="pt-3 border-t" [style.borderColor]="theme().borderColor">
                              <h4 class="font-display text-lg font-medium mb-1" [style.color]="theme().textPrimary">
                                {{ service.title }}
                              </h4>
                              <p class="text-xs sm:text-sm leading-relaxed" [style.color]="theme().textSecondary">
                                {{ service.desc }}
                              </p>
                            </div>
                          }
                        </div>
                      }

                      @if (item.answerDetails) {
                        <div class="space-y-4">
                          @for (paragraph of item.answerDetails; track $index) {
                            <p>{{ paragraph }}</p>
                          }
                        </div>
                      }

                      @if (item.hasCta) {
                        <div class="pt-5 mt-2 border-t flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4" [style.borderColor]="theme().borderColor">
                          <div>
                            <span class="font-mono-meta text-[#c87d4b] block">Cotización Personalizada</span>
                            <span class="text-xs sm:text-sm block mt-1" [style.color]="theme().textSecondary">
                              Escribime directamente para coordinar fechas y disponibilidad.
                            </span>
                          </div>
                          <a
                            [href]="whatsappUrl()"
                            target="_blank"
                            rel="noopener noreferrer"
                            class="inline-flex items-center justify-center gap-3 px-6 py-3 min-h-[48px] bg-[#12100e] hover:bg-[#c87d4b] text-[#f2ede4] hover:text-[#0b0a09] text-xs font-medium uppercase tracking-[0.16em] transition-colors duration-300 shrink-0"
                          >
                            <span>Escribir por WhatsApp</span>
                            <span aria-hidden="true">↗</span>
                          </a>
                        </div>
                      }
                    </div>
                  </div>
                </div>
              </div>
            }
          </div>
        </div>
      </div>
    </section>
  `
})
export class FaqComponent {
  readonly siteContentService = inject(SiteContentService);
  readonly authService = inject(AuthService);
  private readonly toastService = inject(ToastService);
  private readonly motionService = inject(MotionService);

  readonly openIndex = signal<number | null>(null);
  readonly showBgPicker = signal<boolean>(false);
  readonly colorPresets = ['#f2ede4', '#faf7f2', '#e6dfd3', '#141210', '#0b0a09', '#1d3935'];

  readonly resolvedBg = computed(() =>
    resolveEditorialBg(this.siteContentService.content().faqBgColor, '#f2ede4')
  );

  readonly theme = computed(() => getContrastTheme(this.resolvedBg()));

  readonly faqItems: FaqItem[] = [
    {
      id: 'servicios',
      number: '01',
      category: 'Coberturas & Sesiones',
      question: '¿Qué servicios ofrecés?',
      servicesList: [
        {
          title: 'Fotografía de Moda & Editorial',
          desc: 'Books de modelos, lookbooks para colecciones y campañas estéticas de alto impacto.'
        },
        {
          title: 'Fotografía de Producto & Comercial',
          desc: 'Contenido visual refinado para e-commerce, catálogos digitales e impresos y redes sociales.'
        },
        {
          title: 'Eventos Sociales',
          desc: 'Casamientos, aniversarios, cumpleaños y celebraciones privadas con enfoque documental.'
        },
        {
          title: 'Arquitectura & Espacios',
          desc: 'Registro de diseño interior, arquitectura contemporánea y locales comerciales.'
        },
        {
          title: 'Sesiones Personalizadas',
          desc: 'Retratos de autor, sesiones en estudio o exteriores y proyectos artísticos a medida.'
        }
      ]
    },
    {
      id: 'edicion',
      number: '02',
      category: 'Proceso & Calidad',
      question: '¿Los servicios incluyen postproducción y edición?',
      answerDetails: [
        'Sí, absolutamente. El servicio abarca el proceso completo de principio a fin: desde la preproducción y la toma fotográfica durante la sesión o evento, hasta el revelado digital minucioso de cada toma seleccionada.',
        'Cada fotografía entregada pasa por corrección de color profesional, calibración de contraste, exposición y retoque en alta resolución, asegurando la máxima calidad tanto para impresión fine-art como para su publicación en plataformas digitales.'
      ]
    },
    {
      id: 'contratacion',
      number: '03',
      category: 'Presupuestos & Reservas',
      question: '¿Cuáles son los valores y formas de contratación?',
      answerDetails: [
        'Cada proyecto es único y los presupuestos se adaptan de forma personalizada al tipo de cobertura requerida, la cantidad de horas de trabajo, la locación del evento o sesión y los entregables pactados.',
        'Para recibir una cotización precisa y detallada según tus fechas o resolver cualquier duda adicional que no esté contemplada aquí, te invito a escribirme directamente por WhatsApp.'
      ],
      hasCta: true
    }
  ];

  readonly whatsappUrl = computed(() => {
    const rawNumber = this.siteContentService.content().whatsappNumber || this.siteContentService.content().contactPhone || '5491100000000';
    const cleanNumber = rawNumber.replace(/\D/g, '');
    const message = encodeURIComponent('Hola! Me gustaría consultar por presupuestos y disponibilidad para una sesión o cobertura fotográfica.');
    return `https://wa.me/${cleanNumber}?text=${message}`;
  });

  toggle(index: number) {
    this.openIndex.update(current => (current === index ? null : index));
  }

  scrollToContact(event: Event) {
    event.preventDefault();
    const el = document.getElementById('contact');
    if (el) {
      this.motionService.scrollTo(el, 0);
    }
  }

  onSelectBg(color: string) {
    this.siteContentService.updateContent({ faqBgColor: color }).subscribe({
      next: () => {
        this.toastService.success(`Fondo de FAQ actualizado a ${color}`);
      }
    });
  }

  onLiveBg(event: Event) {
    const input = event.target as HTMLInputElement;
    if (input && input.value) {
      this.siteContentService.content.update(curr => ({ ...curr, faqBgColor: input.value }));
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
    this.siteContentService.updateContent({ isFaqVisible: true }).subscribe({
      next: () => {
        this.toastService.success('Sección "FAQ" activada y pública');
      }
    });
  }
}

import { Component, EventEmitter, Output, inject, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ContactService } from '../../services/contact.service';
import { SiteContentService } from '../../services/site-content.service';
import { AuthService } from '../../services/auth.service';
import { ToastService } from '../../services/toast.service';
import { ContactMessage } from '../../models/contact.model';
import { ScrollRevealDirective } from '../../directives/scroll-reveal.directive';
import { getContrastTheme, resolveEditorialBg } from '../../utils/color-contrast.util';

@Component({
  selector: 'app-contact',
  standalone: true,
  imports: [CommonModule, FormsModule, ScrollRevealDirective],
  template: `
    <section
      id="contact"
      class="py-24 sm:py-32 lg:py-40 relative transition-colors duration-500 overflow-x-clip"
      [style.backgroundColor]="resolvedBg()"
      [style.color]="theme().textPrimary"
    >
      <!-- Admin Draft Notification Banner -->
      @if (authService.isAdmin() && siteContentService.content().isContactoVisible === false) {
        <div class="max-w-[1480px] mx-auto px-5 sm:px-8 lg:px-12 mb-10">
          <div class="p-4 border border-amber-500/40 bg-amber-500/10 flex flex-col sm:flex-row items-center justify-between gap-3">
            <div class="text-xs">
              <strong class="uppercase tracking-wider text-amber-400">Borrador / Oculto al público:</strong>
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
        <!-- Chapter Header Bar & Admin Actions -->
        <div class="flex flex-wrap items-center justify-between gap-4 border-b pb-5 mb-14 sm:mb-20" [style.borderColor]="theme().borderColor">
          <span class="font-mono-meta text-[#c87d4b]">07 / Comisiones &amp; Contacto</span>

          @if (authService.isAdmin()) {
            <div class="flex flex-wrap items-center gap-2.5">
              <div class="relative">
                <button
                  type="button"
                  (click)="showBgPicker.set(!showBgPicker())"
                  class="touch-target-48 inline-flex items-center gap-2 px-3.5 py-2 bg-white text-neutral-900 text-xs font-semibold border border-neutral-300 cursor-pointer"
                  title="Cambiar color de fondo de Contacto"
                >
                  <span class="w-3.5 h-3.5 rounded-full border border-black/20" [style.backgroundColor]="resolvedBg()"></span>
                  <span>Fondo</span>
                </button>

                @if (showBgPicker()) {
                  <div class="fixed inset-0 z-40" (click)="showBgPicker.set(false)"></div>
                  <div class="absolute top-full right-0 mt-2 z-50 p-4 bg-white shadow-2xl border border-neutral-200 w-72 text-neutral-900 animate-fadeIn" (click)="$event.stopPropagation()">
                    <div class="flex items-center justify-between mb-3 pb-2 border-b border-neutral-100">
                      <span class="text-xs font-bold uppercase tracking-wider">Fondo: Contacto</span>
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
                      <input type="text" [value]="resolvedBg()" (change)="onSaveBgText($event)" placeholder="#0b0a09" class="flex-1 px-3 py-1.5 text-xs font-mono border border-neutral-300 uppercase" />
                    </div>
                  </div>
                }
              </div>

              <button
                type="button"
                (click)="openInbox.emit()"
                class="inline-flex items-center gap-2 border border-current/25 px-4 py-2 text-xs font-semibold uppercase tracking-[0.14em] hover:border-[#c87d4b] hover:text-[#c87d4b] transition cursor-pointer min-h-[44px]"
              >
                <span>Mensajes Recibidos</span>
              </button>

              <button
                type="button"
                (click)="editContact.emit()"
                class="inline-flex items-center gap-2 bg-[#c87d4b] hover:bg-[#dfa074] text-[#0b0a09] px-4 py-2 text-xs font-semibold uppercase tracking-[0.14em] transition cursor-pointer min-h-[44px]"
              >
                <span>Editar Datos</span>
              </button>
            </div>
          }
        </div>

        <!-- Monumental Editorial Invitation -->
        <div appScrollReveal="fade-up" class="mb-16 sm:mb-24 max-w-5xl">
          <h2
            class="editorial-title break-words"
            style="font-size: clamp(2.35rem, 6.6vw, 6.4rem);"
            [style.color]="theme().textPrimary"
          >
            {{ siteContentService.content().contactTitle || '¡Contactate conmigo!' }}
          </h2>
          <p
            class="mt-6 text-base sm:text-xl font-light leading-relaxed max-w-2xl"
            [style.color]="theme().textSecondary"
          >
            {{ siteContentService.content().contactSubtitle || '¡Si tenés una idea en mente, no dudes en comunicarte conmigo! Estoy a tu disposición para crear un proyecto junta/os.' }}
          </p>
        </div>

        <!-- Asymmetric Split: Studio Ledger (Left) + Architectural Line Form (Right) -->
        <div class="grid grid-cols-1 lg:grid-cols-12 gap-14 lg:gap-12 items-start">
          <!-- Left: Direct Studio Ledger (No Cards, Pure Typography & Hairlines) -->
          <div appScrollReveal="fade-up" [revealDelay]="80" class="lg:col-span-5 divide-y border-y" [style.borderColor]="theme().borderColor">
            <div class="py-5 sm:py-6 flex flex-col sm:flex-row sm:items-baseline justify-between gap-1.5" [style.borderColor]="theme().borderColor">
              <span class="font-mono-meta" [style.color]="theme().textMuted">Ubicación</span>
              <span class="text-sm sm:text-base font-light" [style.color]="theme().textPrimary">
                {{ siteContentService.content().contactLocation || 'Mar del Plata, Argentina.' }}
              </span>
            </div>

            <div class="py-5 sm:py-6 flex flex-col sm:flex-row sm:items-baseline justify-between gap-1.5" [style.borderColor]="theme().borderColor">
              <span class="font-mono-meta" [style.color]="theme().textMuted">Email Directo</span>
              <a
                [href]="'mailto:' + (siteContentService.content().contactEmail || 'julietamarateo4@gmail.com')"
                class="editorial-link text-sm sm:text-base font-light break-all"
                [style.color]="theme().textPrimary"
              >
                {{ siteContentService.content().contactEmail || 'julietamarateo4@gmail.com' }}
              </a>
            </div>

            <div class="py-5 sm:py-6 flex flex-col sm:flex-row sm:items-baseline justify-between gap-1.5" [style.borderColor]="theme().borderColor">
              <span class="font-mono-meta" [style.color]="theme().textMuted">WhatsApp</span>
              <a
                [href]="'https://wa.me/' + cleanPhone(siteContentService.content().whatsappNumber || siteContentService.content().contactPhone)"
                target="_blank"
                rel="noopener noreferrer"
                class="editorial-link text-sm sm:text-base font-light"
                [style.color]="theme().textPrimary"
              >
                <span>{{ siteContentService.content().contactPhone || '+54 2281 311917' }}</span>
                <span aria-hidden="true">↗</span>
              </a>
            </div>

            @if (siteContentService.content().instagramHandle) {
              <div class="py-5 sm:py-6 flex flex-col sm:flex-row sm:items-baseline justify-between gap-1.5" [style.borderColor]="theme().borderColor">
                <span class="font-mono-meta" [style.color]="theme().textMuted">Instagram</span>
                <a
                  [href]="'https://instagram.com/' + cleanHandle(siteContentService.content().instagramHandle)"
                  target="_blank"
                  rel="noopener noreferrer"
                  class="editorial-link text-sm sm:text-base font-light"
                  [style.color]="theme().textPrimary"
                >
                  <span>{{ siteContentService.content().instagramHandle }}</span>
                  <span aria-hidden="true">↗</span>
                </a>
              </div>
            }
          </div>

          <!-- Right: Borderless Architectural Inquiry Form (Zero White Box) -->
          <div appScrollReveal="fade-up" [revealDelay]="160" class="lg:col-span-6 lg:col-start-7">
            <h3 class="font-mono-meta text-[#c87d4b] mb-8">
              Enviar una Consulta
            </h3>

            <form (ngSubmit)="onSubmit()" class="space-y-8" novalidate>
              <div class="grid grid-cols-1 sm:grid-cols-2 gap-8">
                <div>
                  <label for="contact-name" class="block font-mono-meta mb-2" [style.color]="theme().textMuted">
                    Nombre completo *
                  </label>
                  <input
                    id="contact-name"
                    type="text"
                    [(ngModel)]="formData.name"
                    name="name"
                    required
                    autocomplete="name"
                    [disabled]="submitting()"
                    placeholder="Tu nombre"
                    class="w-full py-3 min-h-[48px] bg-transparent border-0 border-b text-base font-light transition-colors duration-300 focus:outline-none focus:border-[#c87d4b] disabled:opacity-50 placeholder:text-[#8f877b] placeholder:opacity-80"
                    [style.borderColor]="theme().inputBorder"
                    [style.color]="theme().inputText"
                  />
                </div>

                <div>
                  <label for="contact-email" class="block font-mono-meta mb-2" [style.color]="theme().textMuted">
                    Email *
                  </label>
                  <input
                    id="contact-email"
                    type="email"
                    [(ngModel)]="formData.email"
                    name="email"
                    required
                    autocomplete="email"
                    [disabled]="submitting()"
                    placeholder="tu@email.com"
                    class="w-full py-3 min-h-[48px] bg-transparent border-0 border-b text-base font-light transition-colors duration-300 focus:outline-none focus:border-[#c87d4b] disabled:opacity-50 placeholder:text-[#8f877b] placeholder:opacity-80"
                    [style.borderColor]="theme().inputBorder"
                    [style.color]="theme().inputText"
                  />
                </div>
              </div>

              <div>
                <label for="contact-subject" class="block font-mono-meta mb-2" [style.color]="theme().textMuted">
                  Tipo de proyecto / Asunto
                </label>
                <input
                  id="contact-subject"
                  type="text"
                  [(ngModel)]="formData.subject"
                  name="subject"
                  [disabled]="submitting()"
                  placeholder="Ej. Editorial de moda, retrato, producto o copia Fine Art"
                  class="w-full py-3 min-h-[48px] bg-transparent border-0 border-b text-base font-light transition-colors duration-300 focus:outline-none focus:border-[#c87d4b] disabled:opacity-50 placeholder:text-[#8f877b] placeholder:opacity-80"
                  [style.borderColor]="theme().inputBorder"
                  [style.color]="theme().inputText"
                />
              </div>

              <div>
                <label for="contact-message" class="block font-mono-meta mb-2" [style.color]="theme().textMuted">
                  Mensaje *
                </label>
                <textarea
                  id="contact-message"
                  [(ngModel)]="formData.message"
                  name="message"
                  required
                  rows="4"
                  [disabled]="submitting()"
                  placeholder="Contame sobre tu idea, locación, fecha estimada o lo que te gustaría crear..."
                  class="w-full py-3 bg-transparent border-0 border-b text-base font-light transition-colors duration-300 focus:outline-none focus:border-[#c87d4b] disabled:opacity-50 resize-y placeholder:text-[#8f877b] placeholder:opacity-80"
                  [style.borderColor]="theme().inputBorder"
                  [style.color]="theme().inputText"
                ></textarea>
              </div>

              @if (errorMessage()) {
                <div class="p-4 border border-rose-500/40 bg-rose-500/10 text-rose-300 text-sm" role="alert">
                  {{ errorMessage() }}
                </div>
              }

              <div class="pt-2 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <button
                  type="submit"
                  [disabled]="submitting()"
                  class="group inline-flex items-center justify-center gap-4 px-9 py-4 min-h-[52px] bg-[#f2ede4] hover:bg-[#c87d4b] text-[#0b0a09] text-xs font-semibold uppercase tracking-[0.2em] transition-all duration-400 disabled:opacity-50 cursor-pointer"
                >
                  @if (submitting()) {
                    <svg class="animate-spin h-4 w-4" fill="none" viewBox="0 0 24 24">
                      <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                      <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    <span>Enviando...</span>
                  } @else {
                    <span>Enviar Mensaje</span>
                    <span class="transition-transform duration-300 group-hover:translate-x-1">→</span>
                  }
                </button>

                <span class="font-mono text-[10px] tracking-[0.14em] uppercase" [style.color]="theme().textMuted">
                  Respuesta directa del estudio
                </span>
              </div>
            </form>
          </div>
        </div>
      </div>
    </section>
  `
})
export class ContactComponent {
  @Output() editContact = new EventEmitter<void>();
  @Output() openInbox = new EventEmitter<void>();

  readonly siteContentService = inject(SiteContentService);
  readonly authService = inject(AuthService);
  private readonly contactService = inject(ContactService);
  private readonly toastService = inject(ToastService);

  readonly submitting = signal(false);
  readonly errorMessage = signal<string | null>(null);
  readonly showBgPicker = signal<boolean>(false);
  readonly colorPresets = ['#0b0a09', '#141210', '#1d3935', '#f2ede4', '#faf7f2', '#e6dfd3'];

  readonly resolvedBg = computed(() =>
    resolveEditorialBg(this.siteContentService.content().contactoBgColor, '#0b0a09')
  );

  readonly theme = computed(() => getContrastTheme(this.resolvedBg()));

  formData: ContactMessage = {
    name: '',
    email: '',
    subject: '',
    message: ''
  };

  cleanHandle(handle?: string): string {
    return (handle || '').replace('@', '').trim();
  }

  cleanPhone(phone?: string): string {
    return (phone || '').replace(/\D/g, '');
  }

  onSelectBg(color: string) {
    this.siteContentService.updateContent({ contactoBgColor: color }).subscribe({
      next: () => {
        this.toastService.success(`Fondo de Contacto actualizado a ${color}`);
      }
    });
  }

  onLiveBg(event: Event) {
    const input = event.target as HTMLInputElement;
    if (input && input.value) {
      this.siteContentService.content.update(curr => ({ ...curr, contactoBgColor: input.value }));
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
    this.siteContentService.updateContent({ isContactoVisible: true }).subscribe({
      next: () => {
        this.toastService.success('Sección "Contacto" activada y pública');
      }
    });
  }

  onSubmit() {
    if (this.submitting()) return;

    if (!this.formData.name || !this.formData.email || !this.formData.message) {
      this.toastService.error('Por favor completá todos los campos requeridos');
      return;
    }

    this.errorMessage.set(null);
    this.submitting.set(true);

    this.contactService.sendMessage(this.formData).subscribe({
      next: (response) => {
        this.submitting.set(false);
        if ((response.status === 200 || response.status === 201) && response.body?.success) {
          this.toastService.success('¡Mensaje enviado con éxito! Me pondré en contacto pronto.');
          this.errorMessage.set(null);
          this.formData = {
            name: '',
            email: '',
            subject: '',
            message: ''
          };
        } else {
          const errorMsg = 'Hubo un error al enviar el mensaje. Por favor, intentá de nuevo o escribime por redes/WhatsApp.';
          this.errorMessage.set(errorMsg);
          this.toastService.error(errorMsg);
        }
      },
      error: () => {
        this.submitting.set(false);
        const errorMsg = 'Hubo un error al enviar el mensaje. Por favor, intentá de nuevo o escribime por redes/WhatsApp.';
        this.errorMessage.set(errorMsg);
        this.toastService.error(errorMsg);
      }
    });
  }
}

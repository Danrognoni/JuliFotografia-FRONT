import { Component, EventEmitter, HostListener, Output, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../services/auth.service';
import { ToastService } from '../../services/toast.service';

@Component({
  selector: 'app-login-modal',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Acceso de estudio"
      class="fixed inset-0 z-[9990] flex items-center justify-center p-4 bg-[#050404]/80 backdrop-blur-sm animate-fadeIn"
      (click)="close.emit()"
    >
      <div
        class="bg-[#11100f] text-[#f2ede4] shadow-[0_30px_90px_rgba(0,0,0,0.85)] max-w-md w-full p-7 sm:p-9 border border-[#f2ede4]/15 relative"
        (click)="$event.stopPropagation()"
      >
        <button
          type="button"
          (click)="close.emit()"
          class="touch-target-48 absolute top-4 right-4 w-11 h-11 text-[#8f877b] hover:text-[#f2ede4] transition cursor-pointer"
          aria-label="Cerrar modal"
        >
          ✕
        </button>

        <div class="mb-8 space-y-2">
          <span class="font-mono-meta text-[#c87d4b] block">Estudio · CMS Privado</span>
          <h2 class="font-display text-3xl sm:text-4xl font-light text-[#f2ede4]">Iniciar Sesión</h2>
          <p class="text-xs text-[#c7bfb3] font-light leading-relaxed">
            Accedé para curar el archivo fotográfico, editar textos y administrar las obras físicas.
          </p>
        </div>

        <form (ngSubmit)="onSubmit()" class="space-y-6">
          <div>
            <label for="login-email" class="block font-mono-meta text-[#8f877b] mb-2">Correo Electrónico</label>
            <input
              id="login-email"
              type="email"
              [(ngModel)]="email"
              name="email"
              required
              autocomplete="email"
              placeholder="julietamarateo4@gmail.com"
              class="w-full py-3 min-h-[48px] bg-transparent border-0 border-b border-[#f2ede4]/25 focus:border-[#c87d4b] text-base font-light text-[#f2ede4] focus:outline-none transition placeholder:opacity-35"
            />
          </div>

          <div>
            <label for="login-password" class="block font-mono-meta text-[#8f877b] mb-2">Contraseña</label>
            <input
              id="login-password"
              type="password"
              [(ngModel)]="password"
              name="password"
              required
              autocomplete="current-password"
              placeholder="••••••••"
              class="w-full py-3 min-h-[48px] bg-transparent border-0 border-b border-[#f2ede4]/25 focus:border-[#c87d4b] text-base font-light text-[#f2ede4] focus:outline-none transition placeholder:opacity-35"
            />
          </div>

          <button
            type="submit"
            [disabled]="loading()"
            class="w-full min-h-[50px] py-3.5 bg-[#f2ede4] hover:bg-[#c87d4b] text-[#0b0a09] text-xs font-semibold uppercase tracking-[0.2em] transition disabled:opacity-50 flex items-center justify-center gap-2 mt-4 cursor-pointer"
          >
            @if (loading()) {
              <span>Verificando...</span>
            } @else {
              <span>Entrar al Estudio →</span>
            }
          </button>
        </form>
      </div>
    </div>
  `
})
export class LoginModalComponent {
  @Output() close = new EventEmitter<void>();

  private readonly authService = inject(AuthService);
  private readonly toastService = inject(ToastService);

  email = '';
  password = '';
  readonly loading = signal(false);

  @HostListener('window:keydown.escape')
  onEscape() {
    this.close.emit();
  }

  onSubmit() {
    if (!this.email || !this.password) {
      this.toastService.error('Por favor completá todos los campos');
      return;
    }

    this.loading.set(true);
    this.authService.login({ email: this.email, password: this.password }).subscribe({
      next: () => {
        this.loading.set(false);
        this.toastService.success('¡Sesión iniciada con éxito! Modo edición activado.');
        this.close.emit();
      },
      error: () => {
        this.loading.set(false);
        this.toastService.error('Credenciales incorrectas. Intentá nuevamente.');
      }
    });
  }
}

import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ToastService } from '../../services/toast.service';

@Component({
  selector: 'app-toast-container',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div
      class="fixed bottom-5 right-5 z-[9999] flex flex-col gap-2.5 pointer-events-none max-w-sm w-[calc(100vw-2.5rem)]"
      aria-live="polite"
      aria-atomic="true"
    >
      @for (toast of toastService.toasts(); track toast.id) {
        <div
          class="pointer-events-auto flex items-center justify-between gap-3 px-4 py-3.5 shadow-[0_20px_50px_rgba(0,0,0,0.55)] text-xs sm:text-sm font-light border backdrop-blur-md animate-fadeIn"
          [ngClass]="{
            'bg-[#141210]/95 text-[#f2ede4] border-[#f2ede4]/20': toast.type === 'info',
            'bg-[#141210]/95 text-[#f2ede4] border-[#c87d4b]/60': toast.type === 'success',
            'bg-[#1f1010]/95 text-rose-100 border-rose-500/50': toast.type === 'error'
          }"
        >
          <div class="flex items-center gap-3 min-w-0">
            <span
              class="w-2 h-2 rounded-full shrink-0"
              [ngClass]="{
                'bg-[#c87d4b]': toast.type === 'success',
                'bg-rose-400': toast.type === 'error',
                'bg-[#f2ede4]/60': toast.type === 'info'
              }"
            ></span>
            <span class="leading-snug">{{ toast.message }}</span>
          </div>
          <button
            type="button"
            (click)="toastService.dismiss(toast.id)"
            class="text-[#8f877b] hover:text-[#f2ede4] transition p-1.5 cursor-pointer shrink-0"
            aria-label="Cerrar notificación"
          >
            ✕
          </button>
        </div>
      }
    </div>
  `
})
export class ToastContainerComponent {
  readonly toastService = inject(ToastService);
}

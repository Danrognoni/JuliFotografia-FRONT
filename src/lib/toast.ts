export type ToastKind = 'success' | 'info' | 'error';

export interface ToastItem {
  id: number;
  kind: ToastKind;
  message: string;
}

const TOAST_EVENT = 'juli:toast';
let nextId = 1;

export function showToast(kind: ToastKind, message: string): void {
  if (typeof window === 'undefined') return;
  window.dispatchEvent(new CustomEvent<ToastItem>(TOAST_EVENT, { detail: { id: nextId++, kind, message } }));
}

export const toast = {
  success: (msg: string) => showToast('success', msg),
  info: (msg: string) => showToast('info', msg),
  error: (msg: string) => showToast('error', msg),
};

export function initToastContainer(): void {
  if (typeof window === 'undefined') return;
  const root = document.getElementById('toast-root');
  if (!root || root.dataset.bound === '1') return;
  root.dataset.bound = '1';

  window.addEventListener(TOAST_EVENT, (ev: Event) => {
    const item = (ev as CustomEvent<ToastItem>).detail;
    if (!item) return;

    const el = document.createElement('div');
    const isErr = item.kind === 'error';
    const isOk = item.kind === 'success';
    el.className = `pointer-events-auto flex items-start gap-3 px-4 py-3.5 border shadow-2xl backdrop-blur-md text-xs sm:text-sm max-w-sm animate-fadeIn ${
      isErr
        ? 'bg-[#1f1010]/95 border-rose-500/40 text-rose-100'
        : isOk
          ? 'bg-[#141210]/95 border-[#c87d4b]/50 text-[#f2ede4]'
          : 'bg-[#141210]/95 border-[#f2ede4]/20 text-[#f2ede4]'
    }`;

    const dot = document.createElement('span');
    dot.className = `w-2 h-2 rounded-full mt-1.5 shrink-0 ${
      isErr ? 'bg-rose-400' : isOk ? 'bg-[#c87d4b]' : 'bg-[#f2ede4]/60'
    }`;

    const text = document.createElement('span');
    text.className = 'leading-relaxed flex-1';
    text.textContent = item.message;

    const close = document.createElement('button');
    close.type = 'button';
    close.className = 'text-current opacity-60 hover:opacity-100 ml-2 cursor-pointer';
    close.textContent = '✕';
    close.setAttribute('aria-label', 'Cerrar notificación');
    close.onclick = () => el.remove();

    el.appendChild(dot);
    el.appendChild(text);
    el.appendChild(close);
    root.appendChild(el);

    setTimeout(() => {
      el.style.opacity = '0';
      el.style.transition = 'opacity 0.25s ease';
      setTimeout(() => el.remove(), 260);
    }, isErr ? 4500 : 3500);
  });
}

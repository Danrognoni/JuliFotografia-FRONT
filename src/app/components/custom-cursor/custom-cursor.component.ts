import {
  Component,
  ElementRef,
  NgZone,
  OnDestroy,
  PLATFORM_ID,
  ViewChild,
  afterNextRender,
  inject,
  signal
} from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';

@Component({
  selector: 'app-custom-cursor',
  standalone: true,
  imports: [CommonModule],
  template: `
    @if (enabled()) {
      <div
        #cursorEl
        class="atelier-cursor fixed top-0 left-0 z-[10020] pointer-events-none select-none will-change-transform"
        [class.is-visible]="visible()"
        [class.is-labeled]="!!label()"
        [class.is-interactive]="isInteractive() && !label()"
        aria-hidden="true"
      >
        <div class="cursor-shell">
          @if (label()) {
            <span class="cursor-text">{{ label() }}</span>
          }
        </div>
      </div>
    }
  `,
  styles: [`
    .atelier-cursor {
      opacity: 0;
      transition: opacity 0.22s ease;
    }
    .atelier-cursor.is-visible {
      opacity: 1;
    }
    .cursor-shell {
      width: 10px;
      height: 10px;
      margin-left: -5px;
      margin-top: -5px;
      border-radius: 9999px;
      background-color: #c87d4b;
      border: 1px solid rgba(242, 237, 228, 0.55);
      display: flex;
      align-items: center;
      justify-content: center;
      transition:
        width 0.32s cubic-bezier(0.22, 1, 0.36, 1),
        height 0.32s cubic-bezier(0.22, 1, 0.36, 1),
        margin 0.32s cubic-bezier(0.22, 1, 0.36, 1),
        background-color 0.25s ease,
        border-color 0.25s ease;
      box-shadow: 0 8px 28px rgba(0, 0, 0, 0.28);
    }
    .atelier-cursor.is-interactive .cursor-shell {
      width: 32px;
      height: 32px;
      margin-left: -16px;
      margin-top: -16px;
      background-color: rgba(200, 125, 75, 0.14);
      border-color: rgba(200, 125, 75, 0.85);
    }
    .atelier-cursor.is-labeled .cursor-shell {
      width: auto;
      min-width: 82px;
      height: 32px;
      padding: 0 14px;
      margin-left: -41px;
      margin-top: -16px;
      background-color: rgba(11, 10, 9, 0.9);
      border-color: rgba(242, 237, 228, 0.35);
      backdrop-filter: blur(8px);
    }
    .cursor-text {
      font-family: var(--font-mono);
      font-size: 10px;
      letter-spacing: 0.16em;
      text-transform: uppercase;
      color: #f2ede4;
      white-space: nowrap;
      line-height: 1;
    }
  `]
})
export class CustomCursorComponent implements OnDestroy {
  @ViewChild('cursorEl') cursorEl?: ElementRef<HTMLDivElement>;

  private readonly platformId = inject(PLATFORM_ID);
  private readonly ngZone = inject(NgZone);

  readonly enabled = signal(false);
  readonly visible = signal(false);
  readonly label = signal('');
  readonly isInteractive = signal(false);

  private rafId: number | null = null;
  private targetX = -100;
  private targetY = -100;
  private currentX = -100;
  private currentY = -100;

  private inspectElement(el: Element | null) {
    if (!el || !(el instanceof HTMLElement)) {
      this.clearState();
      return;
    }
    if (el.closest('input, textarea, select')) {
      if (this.visible()) this.ngZone.run(() => this.visible.set(false));
      return;
    }
    const cursorHost = el.closest('[data-cursor]') as HTMLElement | null;
    // Never show a page-level cursor label if an overlay dialog is open on top unless the cursor host is inside that dialog
    const openDialog = el.closest('[role="dialog"]');
    const validHost = cursorHost && (!openDialog || openDialog.contains(cursorHost)) ? cursorHost : null;
    const nextLabel = validHost?.getAttribute('data-cursor') || '';
    const interactive = !nextLabel && !!el.closest('a, button, [role="button"], summary');

    if (nextLabel !== this.label() || interactive !== this.isInteractive()) {
      this.ngZone.run(() => {
        this.label.set(nextLabel);
        this.isInteractive.set(interactive);
      });
    }
  }

  private clearState() {
    if (this.label() || this.isInteractive()) {
      this.ngZone.run(() => {
        this.label.set('');
        this.isInteractive.set(false);
      });
    }
  }

  private onMove = (e: PointerEvent) => {
    if (e.pointerType !== 'mouse') return;
    this.targetX = e.clientX;
    this.targetY = e.clientY;
    if (!this.visible()) {
      this.currentX = this.targetX;
      this.currentY = this.targetY;
      this.ngZone.run(() => this.visible.set(true));
    }
    this.inspectElement(e.target as Element | null);
  };

  private onResync = () => {
    if (this.targetX < 0 || this.targetY < 0) {
      this.clearState();
      return;
    }
    requestAnimationFrame(() => {
      const el = document.elementFromPoint(this.targetX, this.targetY);
      this.inspectElement(el);
    });
  };

  private onClear = () => {
    this.clearState();
  };

  private onLeave = () => {
    this.ngZone.run(() => {
      this.visible.set(false);
      this.label.set('');
      this.isInteractive.set(false);
    });
  };

  constructor() {
    afterNextRender(() => {
      if (!isPlatformBrowser(this.platformId)) return;
      const isFinePointer =
        typeof window.matchMedia === 'function' &&
        window.matchMedia('(hover: hover) and (pointer: fine)').matches;
      const prefersReduced =
        typeof window.matchMedia === 'function' &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches;

      if (!isFinePointer || prefersReduced) return;

      this.enabled.set(true);

      this.ngZone.runOutsideAngular(() => {
        window.addEventListener('pointermove', this.onMove, { passive: true });
        window.addEventListener('scroll', this.onClear, { passive: true });
        window.addEventListener('click', this.onResync, { passive: true });
        window.addEventListener('keydown', this.onClear, { passive: true });
        document.documentElement.addEventListener('mouseleave', this.onLeave);

        const loop = () => {
          this.currentX += (this.targetX - this.currentX) * 0.2;
          this.currentY += (this.targetY - this.currentY) * 0.2;
          const el = this.cursorEl?.nativeElement;
          if (el) {
            el.style.transform = `translate3d(${this.currentX.toFixed(1)}px, ${this.currentY.toFixed(1)}px, 0)`;
          }
          this.rafId = requestAnimationFrame(loop);
        };
        this.rafId = requestAnimationFrame(loop);
      });
    });
  }

  ngOnDestroy(): void {
    if (!isPlatformBrowser(this.platformId)) return;
    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
    }
    window.removeEventListener('pointermove', this.onMove);
    window.removeEventListener('scroll', this.onClear);
    window.removeEventListener('click', this.onResync);
    window.removeEventListener('keydown', this.onClear);
    document.documentElement.removeEventListener('mouseleave', this.onLeave);
  }
}

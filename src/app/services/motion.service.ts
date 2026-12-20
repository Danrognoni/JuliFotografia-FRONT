import { Injectable, NgZone, PLATFORM_ID, inject, signal } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import Lenis from 'lenis';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

export type CursorMode = 'default' | 'label' | 'pointer' | 'hidden';

@Injectable({
  providedIn: 'root'
})
export class MotionService {
  private readonly platformId = inject(PLATFORM_ID);
  private readonly ngZone = inject(NgZone);

  private lenis: Lenis | null = null;
  private tickerFn: ((time: number) => void) | null = null;
  private initialized = false;

  readonly isReducedMotion = signal(false);
  readonly scrollProgress = signal(0);
  readonly cursorLabel = signal('');
  readonly cursorMode = signal<CursorMode>('default');

  init(): void {
    if (!isPlatformBrowser(this.platformId) || this.initialized) return;
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return;
    this.initialized = true;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    this.isReducedMotion.set(prefersReduced);

    gsap.registerPlugin(ScrollTrigger);

    this.ngZone.runOutsideAngular(() => {
      if (!prefersReduced) {
        this.lenis = new Lenis({
          duration: 1.15,
          easing: (t: number) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
          smoothWheel: true,
          wheelMultiplier: 0.95,
          touchMultiplier: 1.4
        });

        this.lenis.on('scroll', (e: { progress?: number }) => {
          ScrollTrigger.update();
          if (typeof e?.progress === 'number') {
            this.scrollProgress.set(e.progress);
          }
        });

        this.tickerFn = (time: number) => {
          this.lenis?.raf(time * 1000);
        };
        gsap.ticker.add(this.tickerFn);
        gsap.ticker.lagSmoothing(0);
      } else {
        window.addEventListener(
          'scroll',
          () => {
            const max = document.documentElement.scrollHeight - window.innerHeight;
            this.scrollProgress.set(max > 0 ? window.scrollY / max : 0);
          },
          { passive: true }
        );
      }
    });
  }

  refresh(): void {
    if (!isPlatformBrowser(this.platformId)) return;
    this.ngZone.runOutsideAngular(() => {
      requestAnimationFrame(() => {
        ScrollTrigger.refresh();
      });
    });
  }

  scrollTo(target: string | HTMLElement | number, offset = 0): void {
    if (!isPlatformBrowser(this.platformId)) return;
    if (this.lenis && !this.isReducedMotion()) {
      this.lenis.scrollTo(target, { offset, duration: 1.1 });
      return;
    }
    if (typeof target === 'number') {
      window.scrollTo({ top: target, behavior: this.isReducedMotion() ? 'auto' : 'smooth' });
    } else {
      const el = typeof target === 'string' ? document.querySelector(target) : target;
      el?.scrollIntoView({ behavior: this.isReducedMotion() ? 'auto' : 'smooth', block: 'start' });
    }
  }

  stop(): void {
    this.lenis?.stop();
  }

  start(): void {
    this.lenis?.start();
  }

  setCursor(label: string): void {
    this.cursorLabel.set(label);
    this.cursorMode.set(label ? 'label' : 'default');
  }

  resetCursor(): void {
    this.cursorLabel.set('');
    this.cursorMode.set('default');
  }

  destroy(): void {
    if (this.tickerFn) {
      gsap.ticker.remove(this.tickerFn);
      this.tickerFn = null;
    }
    this.lenis?.destroy();
    this.lenis = null;
    this.initialized = false;
  }
}

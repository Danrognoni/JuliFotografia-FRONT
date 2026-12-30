// Lightweight progressive-enhancement motion engine (zero third-party libs).
// Contract: all content renders visible by default; only below-the-fold items arm for arrival,
// with immediate reveal on intersection and guaranteed failsafe visibility.

export function stopSmoothScroll(): void {
  // Native scroll is controlled via document.body.style.overflow in dialogs
}

export function startSmoothScroll(): void {
  // Native scroll resumes cleanly
}

export function scrollToTarget(target: string | HTMLElement | number): void {
  const prefersReduced =
    typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const behavior: ScrollBehavior = prefersReduced ? 'auto' : 'smooth';

  if (typeof target === 'number') {
    window.scrollTo({ top: target, behavior });
  } else if (typeof target === 'string') {
    document.querySelector(target)?.scrollIntoView({ behavior });
  } else {
    target.scrollIntoView({ behavior });
  }
}

export function initEditorialMotion(): void {
  if (typeof window === 'undefined') return;

  const prefersReduced =
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // 1. Progressive IntersectionObserver Reveals (ONLY elements genuinely below current fold)
  const revealEls = Array.from(document.querySelectorAll<HTMLElement>('[data-reveal]'));
  if (!prefersReduced && typeof IntersectionObserver !== 'undefined' && revealEls.length > 0) {
    const foldThreshold = window.innerHeight * 0.96;
    const toObserve: HTMLElement[] = [];

    for (const el of revealEls) {
      const rect = el.getBoundingClientRect();
      if (rect.top > foldThreshold) {
        const kind = el.dataset.revealKind === 'plate' ? 'armed-plate' : 'armed';
        el.dataset.reveal = kind;
        toObserve.push(el);
      } else {
        el.dataset.reveal = 'revealed';
      }
    }

    if (toObserve.length > 0) {
      const io = new IntersectionObserver(
        entries => {
          for (const entry of entries) {
            if (entry.isIntersecting) {
              const el = entry.target as HTMLElement;
              const delay = Number(el.dataset.revealDelay || '0');
              if (delay > 0) {
                el.style.transitionDelay = `${Math.min(delay, 180)}ms`;
              }
              el.dataset.reveal = 'revealed';
              io.unobserve(el);
            }
          }
        },
        { threshold: 0.04, rootMargin: '0px 0px -24px 0px' }
      );
      toObserve.forEach(el => io.observe(el));

      // Failsafe: if a full-page capture or jump scroll skips intersection, reveal everything cleanly
      const revealVisibleOnScroll = () => {
        const vh = window.innerHeight;
        for (const el of toObserve) {
          if (el.dataset.reveal === 'revealed') continue;
          const r = el.getBoundingClientRect();
          if (r.top < vh + 80) {
            el.dataset.reveal = 'revealed';
            io.unobserve(el);
          }
        }
      };
      window.addEventListener('scroll', revealVisibleOnScroll, { passive: true });
    }
  }

  // 2. Fallback scroll progress hairline for browsers without CSS scroll-driven animations
  const supportsScrollTimeline =
    typeof CSS !== 'undefined' && typeof CSS.supports === 'function' && CSS.supports('animation-timeline: scroll()');
  const progressBar = document.getElementById('scroll-progress-bar');

  if (progressBar && !supportsScrollTimeline) {
    let ticking = false;
    const updateProgress = () => {
      ticking = false;
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      const pct = Math.min(1, Math.max(0, window.scrollY / maxScroll));
      progressBar.style.transformOrigin = 'left center';
      progressBar.style.transform = `scaleX(${pct})`;
    };
    window.addEventListener(
      'scroll',
      () => {
        if (!ticking) {
          ticking = true;
          requestAnimationFrame(updateProgress);
        }
      },
      { passive: true }
    );
    updateProgress();
  }
}

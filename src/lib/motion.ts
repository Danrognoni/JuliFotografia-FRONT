// Ultra-lightweight (<500 bytes) native browser motion & scroll reveals — zero GSAP, zero Lenis, zero RAF cursor lag.

export function stopSmoothScroll(): void {
  // Native scroll is controlled via document.body.style.overflow in modals
}

export function startSmoothScroll(): void {
  // Native scroll resumes cleanly
}

export function scrollToTarget(target: string | HTMLElement | number): void {
  if (typeof target === 'number') {
    window.scrollTo({ top: target, behavior: 'smooth' });
  } else if (typeof target === 'string') {
    document.querySelector(target)?.scrollIntoView({ behavior: 'smooth' });
  } else {
    target.scrollIntoView({ behavior: 'smooth' });
  }
}

export function initEditorialMotion(): void {
  if (typeof window === 'undefined') return;

  const prefersReduced =
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // 1. Native IntersectionObserver Scroll Reveals (GPU opacity + translateY only, unobserves immediately)
  const revealEls = document.querySelectorAll<HTMLElement>('[data-reveal]');
  if (prefersReduced || typeof IntersectionObserver === 'undefined') {
    revealEls.forEach(el => el.classList.add('is-revealed'));
  } else if (revealEls.length > 0) {
    const io = new IntersectionObserver(
      entries => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            const el = entry.target as HTMLElement;
            const delay = Number(el.dataset.revealDelay || '0');
            if (delay > 0) {
              el.style.transitionDelay = `${Math.min(delay, 220)}ms`;
            }
            el.classList.add('is-revealed');
            io.unobserve(el);
          }
        }
      },
      { threshold: 0.05, rootMargin: '40px 0px 40px 0px' }
    );
    revealEls.forEach(el => io.observe(el));
  }

  // 2. Passive, rAF-throttled scroll progress hairline bar
  const progressBar = document.getElementById('scroll-progress-bar');
  if (progressBar) {
    let ticking = false;
    const updateProgress = () => {
      ticking = false;
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      const pct = Math.min(100, Math.max(0, (window.scrollY / maxScroll) * 100));
      progressBar.style.width = `${pct}%`;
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

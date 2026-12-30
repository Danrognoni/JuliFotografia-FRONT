import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';

let lenisInstance: Lenis | null = null;

export function stopSmoothScroll(): void {
  lenisInstance?.stop();
}

export function startSmoothScroll(): void {
  lenisInstance?.start();
}

export function scrollToTarget(target: string | HTMLElement | number, offset = 0): void {
  if (lenisInstance) {
    lenisInstance.scrollTo(target as any, { offset });
    return;
  }
  if (typeof target === 'number') {
    window.scrollTo({ top: target, behavior: 'smooth' });
  } else if (typeof target === 'string') {
    const el = document.querySelector(target);
    el?.scrollIntoView({ behavior: 'smooth' });
  } else {
    target.scrollIntoView({ behavior: 'smooth' });
  }
}

export function initEditorialMotion(): void {
  if (typeof window === 'undefined') return;

  const prefersReduced =
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // 1. Scroll Reveal via IntersectionObserver (lightweight & fast)
  const revealEls = document.querySelectorAll<HTMLElement>('[data-reveal]');
  if (prefersReduced) {
    revealEls.forEach(el => el.classList.add('is-revealed'));
  } else if (revealEls.length > 0) {
    const io = new IntersectionObserver(
      entries => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            const el = entry.target as HTMLElement;
            const delay = Number(el.dataset.revealDelay || '0');
            if (delay > 0) {
              setTimeout(() => el.classList.add('is-revealed'), delay);
            } else {
              el.classList.add('is-revealed');
            }
            io.unobserve(el);
          }
        }
      },
      { threshold: 0.02, rootMargin: '60px 0px 60px 0px' }
    );
    revealEls.forEach(el => io.observe(el));
  }

  // 2. Scroll Progress hairline bar
  const progressBar = document.getElementById('scroll-progress-bar');
  const updateProgress = () => {
    if (!progressBar) return;
    const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    const pct = Math.min(100, Math.max(0, (window.scrollY / maxScroll) * 100));
    progressBar.style.width = `${pct}%`;
  };
  window.addEventListener('scroll', updateProgress, { passive: true });
  updateProgress();

  // 3. Custom Cursor (desktop pointer fine only)
  initCustomCursor(prefersReduced);

  if (prefersReduced) return;

  // 4. Lenis + GSAP ScrollTrigger
  gsap.registerPlugin(ScrollTrigger);

  const lenis = new Lenis({
    duration: 1.15,
    easing: (t: number) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
    smoothWheel: true,
    wheelMultiplier: 0.95,
    touchMultiplier: 1.4,
  });
  lenisInstance = lenis;

  lenis.on('scroll', () => {
    ScrollTrigger.update();
    updateProgress();
  });

  gsap.ticker.add(time => {
    lenis.raf(time * 1000);
  });
  gsap.ticker.lagSmoothing(0);

  // 5. Hero Entrance & Aperture ScrollTrigger
  const heroSection = document.getElementById('home');
  if (heroSection) {
    const lines = heroSection.querySelectorAll('[data-hero-line]');
    if (lines.length > 0) {
      gsap.from(lines, {
        yPercent: 105,
        opacity: 0,
        duration: 1.15,
        stagger: 0.14,
        ease: 'power4.out',
        clearProps: 'transform,opacity',
      });
    }

    const mediaFrame = heroSection.querySelector('[data-hero-media]');
    if (mediaFrame) {
      gsap.to(mediaFrame, {
        clipPath: 'inset(0% 3.5% 4% 3.5%)',
        yPercent: 6,
        ease: 'none',
        scrollTrigger: {
          trigger: heroSection,
          start: 'top top',
          end: 'bottom top',
          scrub: 0.6,
        },
      });
    }

    const heroContent = heroSection.querySelector('[data-hero-content]');
    if (heroContent) {
      gsap.to(heroContent, {
        yPercent: -14,
        opacity: 0.18,
        ease: 'none',
        scrollTrigger: {
          trigger: heroSection,
          start: 'top top',
          end: 'bottom 25%',
          scrub: 0.5,
        },
      });
    }
  }

  // 6. Story Card Darkroom Parallax & Title Separation
  const storySection = document.getElementById('story');
  if (storySection) {
    const backdrop = storySection.querySelector('[data-story-bg]');
    const portrait = storySection.querySelector('[data-story-portrait]');
    const leftTitle = storySection.querySelector('[data-story-left]');
    const rightTitle = storySection.querySelector('[data-story-right]');

    if (backdrop) {
      gsap.to(backdrop, {
        yPercent: 14,
        ease: 'none',
        scrollTrigger: { trigger: storySection, start: 'top bottom', end: 'bottom top', scrub: 0.6 },
      });
    }
    if (portrait) {
      gsap.fromTo(
        portrait,
        { scale: 0.88, yPercent: 6 },
        {
          scale: 1.04,
          yPercent: -4,
          ease: 'none',
          scrollTrigger: { trigger: storySection, start: 'top bottom', end: 'bottom top', scrub: 0.6 },
        }
      );
    }
    if (window.innerWidth >= 1024) {
      if (leftTitle) {
        gsap.fromTo(
          leftTitle,
          { xPercent: 12 },
          {
            xPercent: -6,
            ease: 'none',
            scrollTrigger: { trigger: storySection, start: 'top bottom', end: 'bottom top', scrub: 0.6 },
          }
        );
      }
      if (rightTitle) {
        gsap.fromTo(
          rightTitle,
          { xPercent: -12 },
          {
            xPercent: 6,
            ease: 'none',
            scrollTrigger: { trigger: storySection, start: 'top bottom', end: 'bottom top', scrub: 0.6 },
          }
        );
      }
    }
  }
}

function initCustomCursor(prefersReduced: boolean): void {
  if (prefersReduced) return;
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  if (!finePointer) return;

  const cursor = document.getElementById('custom-cursor');
  const labelEl = document.getElementById('custom-cursor-label');
  if (!cursor || !labelEl) return;

  let targetX = -100;
  let targetY = -100;
  let curX = -100;
  let curY = -100;
  let visible = false;

  const setDefaultStyle = () => {
    cursor.style.width = '10px';
    cursor.style.height = '10px';
    cursor.style.backgroundColor = '#c87d4b';
    cursor.style.border = '1px solid transparent';
    cursor.style.backdropFilter = 'none';
    cursor.style.padding = '0';
    labelEl.textContent = '';
  };

  setDefaultStyle();

  window.addEventListener('pointermove', ev => {
    targetX = ev.clientX;
    targetY = ev.clientY;
    if (!visible) {
      visible = true;
      curX = targetX;
      curY = targetY;
      cursor.style.opacity = '1';
    }

    const target = ev.target as HTMLElement | null;
    if (!target) return;

    if (target.closest('input, textarea, select')) {
      cursor.style.opacity = '0';
      return;
    }

    cursor.style.opacity = '1';
    const labeled = target.closest<HTMLElement>('[data-cursor]');
    if (labeled && labeled.dataset.cursor) {
      cursor.style.width = 'auto';
      cursor.style.height = '32px';
      cursor.style.padding = '0 14px';
      cursor.style.backgroundColor = 'rgba(11, 10, 9, 0.9)';
      cursor.style.border = '1px solid rgba(200, 125, 75, 0.55)';
      cursor.style.backdropFilter = 'blur(8px)';
      labelEl.textContent = labeled.dataset.cursor;
      return;
    }

    if (target.closest('a, button, [role="button"], summary')) {
      cursor.style.width = '32px';
      cursor.style.height = '32px';
      cursor.style.padding = '0';
      cursor.style.backgroundColor = 'rgba(200, 125, 75, 0.16)';
      cursor.style.border = '1px solid #c87d4b';
      cursor.style.backdropFilter = 'none';
      labelEl.textContent = '';
      return;
    }

    setDefaultStyle();
  });

  document.addEventListener('pointerleave', () => {
    cursor.style.opacity = '0';
  });

  const raf = () => {
    curX += (targetX - curX) * 0.2;
    curY += (targetY - curY) * 0.2;
    const rect = cursor.getBoundingClientRect();
    cursor.style.transform = `translate3d(${curX - rect.width / 2}px, ${curY - rect.height / 2}px, 0)`;
    requestAnimationFrame(raf);
  };
  requestAnimationFrame(raf);
}

import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';

gsap.registerPlugin(ScrollTrigger);

/**
 * Calibrated to melon.studio's smooth-scroll physics (module 27773 / Lenis + GSAP ticker)
 * with reduced wheel/touch sensitivity and tempered glide easing so scroll speed is unhurried
 * and OKLab color palette shifts breathe cleanly.
 */
const MELON_SCROLL_CONFIG = {
  lerp: 0.068,
  wheelMultiplier: 0.54,
  touchMultiplier: 0.9,
  smoothWheel: true,
  autoRaf: false,
} as const;

let activeLenis: Lenis | null = null;
let pauseRequests = 0;

function smoothInOutCubic(t: number): number {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

export function getSmoothScroll(): Lenis | null {
  return activeLenis;
}

export function setSmoothScrollPaused(paused: boolean): void {
  pauseRequests = Math.max(0, pauseRequests + (paused ? 1 : -1));
  if (!activeLenis) return;

  if (pauseRequests > 0) {
    activeLenis.stop();
  } else {
    activeLenis.start();
  }
}

export function scrollToTargetSmooth(
  target: HTMLElement | number,
  options: { immediate?: boolean; duration?: number } = {}
): void {
  const reducedMotion =
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const immediate = Boolean(options.immediate || reducedMotion);

  if (activeLenis) {
    const currentY = window.scrollY || window.pageYOffset || 0;
    const targetY =
      typeof target === 'number'
        ? target
        : target.getBoundingClientRect().top + currentY;
    const distance = Math.abs(targetY - currentY);
    const glideDuration =
      options.duration ?? Math.min(2.25, Math.max(1.3, 1.15 + distance / 6500));

    activeLenis.scrollTo(target, {
      immediate,
      force: immediate,
      duration: immediate ? 0 : glideDuration,
      easing: smoothInOutCubic,
    });
    return;
  }

  if (typeof window === 'undefined') return;

  if (typeof target === 'number') {
    window.scrollTo({
      top: target,
      left: 0,
      behavior: immediate ? ('instant' as ScrollBehavior) : 'smooth',
    });
    return;
  }

  target.scrollIntoView({ behavior: immediate ? 'auto' : 'smooth' });
}

export function mountSmoothScroll(): () => void {
  if (typeof window === 'undefined' || typeof document === 'undefined') {
    return () => {};
  }

  const reducedMq = window.matchMedia('(prefers-reduced-motion: reduce)');
  let lenis: Lenis | null = null;
  let tickFn: ((time: number) => void) | null = null;
  let resizeObserver: ResizeObserver | null = null;
  let resizeRafId = 0;
  let unsubScroll: (() => void) | null = null;

  const teardown = () => {
    unsubScroll?.();
    unsubScroll = null;
    if (tickFn) {
      gsap.ticker.remove(tickFn);
      tickFn = null;
    }
    if (resizeRafId) {
      window.cancelAnimationFrame(resizeRafId);
      resizeRafId = 0;
    }
    resizeObserver?.disconnect();
    resizeObserver = null;
    if (lenis) {
      lenis.destroy();
      lenis = null;
    }
    activeLenis = null;
  };

  const setup = () => {
    teardown();
    if (reducedMq.matches) return;

    gsap.ticker.lagSmoothing(0);
    ScrollTrigger.config({
      limitCallbacks: true,
      ignoreMobileResize: true,
    });

    lenis = new Lenis({
      ...MELON_SCROLL_CONFIG,
      anchors: false,
    });
    activeLenis = lenis;

    if (pauseRequests > 0) {
      lenis.stop();
    }

    unsubScroll = lenis.on('scroll', () => {
      ScrollTrigger.update();
    });

    tickFn = (time: number) => {
      lenis?.raf(time * 1000);
    };
    gsap.ticker.add(tickFn, false, true);

    if (typeof ResizeObserver !== 'undefined') {
      resizeObserver = new ResizeObserver(() => {
        if (resizeRafId) return;
        resizeRafId = window.requestAnimationFrame(() => {
          resizeRafId = 0;
          lenis?.resize();
        });
      });
      resizeObserver.observe(document.body);
    }
  };

  setup();
  reducedMq.addEventListener('change', setup);

  return () => {
    reducedMq.removeEventListener('change', setup);
    teardown();
  };
}

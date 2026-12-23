import { type RefObject, useEffect } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

/**
 * Calibrated to melon.studio's `f-nav` ScrollTrigger controller
 * (module 18365 `J` + module 51078): slides the fixed transparent header cleanly
 * above the viewport on downward scroll past `topZonePx`, and restores it
 * smoothly once upward scroll clears the hysteresis threshold.
 */
export const MELON_NAV_SCROLL = {
  minHideOffsetPx: 96,
  durationSec: 0.3,
  topZonePx: 80,
  downThresholdPx: 4,
  upThresholdPx: 24,
  ease: 'power1.out',
} as const;

export interface UseTopbarScrollOptions {
  enabled?: boolean;
  forceVisible?: boolean;
  resetKey?: string | number;
}

export function useTopbarScroll(
  headerRef: RefObject<HTMLElement | null>,
  options: UseTopbarScrollOptions = {},
): void {
  const { enabled = true, forceVisible = false, resetKey } = options;

  useEffect(() => {
    const headerEl = headerRef.current;
    if (!headerEl || !enabled) return;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reducedMotion || forceVisible) {
      gsap.killTweensOf(headerEl);
      gsap.set(headerEl, { y: 0, clearProps: 'transform' });
      return;
    }

    let isHidden = false;
    let anchorY = window.scrollY || window.pageYOffset || 0;

    const resolveHideY = () =>
      -Math.max(MELON_NAV_SCROLL.minHideOffsetPx, Math.ceil(headerEl.offsetHeight + 8));

    const setHidden = (nextHidden: boolean) => {
      if (nextHidden === isHidden) return;
      isHidden = nextHidden;
      gsap.to(headerEl, {
        y: nextHidden ? resolveHideY() : 0,
        duration: MELON_NAV_SCROLL.durationSec,
        ease: MELON_NAV_SCROLL.ease,
        overwrite: true,
      });
    };

    const syncAtScroll = (scrollY: number) => {
      const delta = scrollY - anchorY;

      if (scrollY <= MELON_NAV_SCROLL.topZonePx) {
        setHidden(false);
        anchorY = scrollY;
        return;
      }

      if (delta > 0) {
        if (delta < MELON_NAV_SCROLL.downThresholdPx) return;
        setHidden(true);
        anchorY = scrollY;
        return;
      }

      if (-delta >= MELON_NAV_SCROLL.upThresholdPx) {
        setHidden(false);
        anchorY = scrollY;
      }
    };

    const trigger = ScrollTrigger.create({
      id: 'f-nav',
      start: 0,
      end: 'max',
      onUpdate: (self) => syncAtScroll(self.scroll()),
      onRefresh: (self) => {
        const y = self.scroll();
        if (y <= MELON_NAV_SCROLL.topZonePx) {
          anchorY = y;
          setHidden(false);
        }
      },
    });

    const onFocusIn = () => {
      anchorY = window.scrollY || window.pageYOffset || 0;
      setHidden(false);
    };

    headerEl.addEventListener('focusin', onFocusIn);

    return () => {
      headerEl.removeEventListener('focusin', onFocusIn);
      trigger.kill();
      gsap.killTweensOf(headerEl);
      gsap.set(headerEl, { clearProps: 'transform' });
    };
  }, [headerRef, enabled, forceVisible, resetKey]);
}

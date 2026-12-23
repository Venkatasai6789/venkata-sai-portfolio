import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { getSmoothScroll, scrollToTargetSmooth } from './smooth-scroll';

/**
 * Synchronously resets window scroll (and Lenis target state when active) to (0, 0)
 * while bypassing CSS `scroll-behavior: smooth` on `<html>` so route changes
 * settle cleanly at the top before GSAP ScrollTrigger measurements run.
 */
export function scrollWindowToTopInstant(): void {
  const lenis = getSmoothScroll();
  if (lenis) {
    lenis.scrollTo(0, { immediate: true, force: true });
  }

  const root = document.documentElement;
  const previousScrollBehavior = root.style.scrollBehavior;
  root.style.scrollBehavior = 'auto';
  window.scrollTo({ top: 0, left: 0, behavior: 'instant' as ScrollBehavior });
  root.scrollTop = 0;
  document.body.scrollTop = 0;
  root.style.scrollBehavior = previousScrollBehavior;
}

/**
 * Synchronously jumps to an exact document Y offset with zero scroll animation,
 * keeping Lenis in lockstep even while paused and updating ScrollTrigger + OKLab theme.
 */
export function scrollToYInstant(rawTargetY: number): void {
  const root = document.documentElement;
  const maxScroll = Math.max(0, root.scrollHeight - window.innerHeight);
  const targetY = Math.max(0, Math.min(maxScroll, Math.round(rawTargetY)));

  const previousScrollBehavior = root.style.scrollBehavior;
  root.style.scrollBehavior = 'auto';
  window.scrollTo({ top: targetY, left: 0, behavior: 'instant' as ScrollBehavior });
  root.scrollTop = targetY;
  document.body.scrollTop = targetY;

  const lenis = getSmoothScroll();
  if (lenis) {
    lenis.scrollTo(targetY, { immediate: true, force: true });
  }

  root.style.scrollBehavior = previousScrollBehavior;
  ScrollTrigger.update();
}

/**
 * Synchronously jumps straight to a target section element with zero scroll animation,
 * keeping Lenis in lockstep even while paused and forcing ScrollTrigger + OKLab theme
 * sync. Honors CSS `scroll-margin-top` only when the preceding sibling shares the same
 * surface tone (e.g. `#projects` below `#about`), keeping tone boundaries like `#about`
 * and `top top` scrubbed stages like `#gallery` flush at `y = 0`.
 */
export function scrollToElementInstant(target: HTMLElement): void {
  const currentY = window.scrollY || window.pageYOffset || 0;
  const prevSibling = target.previousElementSibling as HTMLElement | null;
  const sharesSurfaceAbove =
    Boolean(prevSibling?.dataset.toneSection) &&
    prevSibling?.dataset.toneSection === target.dataset.toneSection;
  const scrollMarginTop =
    sharesSurfaceAbove && target.id !== 'gallery'
      ? Number.parseFloat(getComputedStyle(target).scrollMarginTop) || 0
      : 0;
  scrollToYInstant(target.getBoundingClientRect().top + currentY - scrollMarginTop);
}

/** Smoothly glides to an element or document offset through the active smooth-scroll curve. */
export function scrollToTarget(target: HTMLElement | number, immediate = false): void {
  scrollToTargetSmooth(target, { immediate });
}

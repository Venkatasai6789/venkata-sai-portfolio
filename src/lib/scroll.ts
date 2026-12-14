/**
 * Synchronously resets window scroll to (0, 0) while temporarily bypassing CSS
 * `scroll-behavior: smooth` on `<html>` so route transitions land at the top
 * before GSAP ScrollTrigger measurements or first paint occur.
 */
export function scrollWindowToTopInstant(): void {
  const root = document.documentElement;
  const previousScrollBehavior = root.style.scrollBehavior;
  root.style.scrollBehavior = 'auto';
  window.scrollTo({ top: 0, left: 0, behavior: 'instant' as ScrollBehavior });
  root.scrollTop = 0;
  document.body.scrollTop = 0;
  root.style.scrollBehavior = previousScrollBehavior;
}

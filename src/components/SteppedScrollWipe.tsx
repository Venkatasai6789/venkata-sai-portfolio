import { type CSSProperties, useLayoutEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

export interface SteppedScrollWipeProps {
  /** Column heights for outer [1], middle [2], and center [3] panels. Defaults match Hero -> About. */
  heights?: readonly [string, string, string];
  /** Optional solid fill color (flat token only, zero gradients). Defaults to `--hero-exit-wipe-bg`. */
  fillColor?: string;
  /** Positioning wrapper class matching the existing 5-column wipe rules. */
  className?: string;
  start?: string;
  end?: string;
  scrub?: boolean | number;
}

/**
 * Reusable 5-column symmetric stepped scroll wipe extracted from Hero -> About.
 * Scrubs center-out columns (`20rem / 30rem / 45rem`, `scrub: 1`) across the
 * section seam on desktop (`>= 992px`) and hides cleanly under reduced motion.
 */
export function SteppedScrollWipe({
  heights = ['20rem', '30rem', '45rem'],
  fillColor,
  className = 'hero-bg',
  start = 'clamp(bottom bottom)',
  end = 'clamp(bottom top)',
  scrub = 1,
}: SteppedScrollWipeProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [hOuter, hMid, hCenter] = heights;

  useLayoutEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const ctx = gsap.context(() => {
      const mm = gsap.matchMedia();

      mm.add('(min-width: 992px) and (prefers-reduced-motion: no-preference)', () => {
        const q = gsap.utils.selector(el);
        const items = q('.bg-item');
        gsap.set(items, { scaleY: 0, transformOrigin: '50% 100%' });

        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: el,
            start,
            end,
            scrub,
          },
        });

        tl.to(items, { scaleY: 1, duration: 1, ease: 'none' }, 0);
      });
    }, containerRef);

    return () => ctx.revert();
  }, [hOuter, hMid, hCenter, start, end, scrub]);

  const baseStyle: CSSProperties | undefined = fillColor
    ? { backgroundColor: fillColor }
    : undefined;

  return (
    <div ref={containerRef} className={className} aria-hidden="true">
      <div data-item-1="" className="bg-item" style={{ ...baseStyle, height: hOuter }} />
      <div data-item-2="" className="bg-item" style={{ ...baseStyle, height: hMid }} />
      <div data-item-3="" className="bg-item" style={{ ...baseStyle, height: hCenter }} />
      <div data-item-2="" className="bg-item" style={{ ...baseStyle, height: hMid }} />
      <div data-item-1="" className="bg-item" style={{ ...baseStyle, height: hOuter }} />
    </div>
  );
}

import { type ReactNode, useLayoutEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import gsap from 'gsap';

interface PageTransitionCurtainProps {
  children: ReactNode;
}

/**
 * Lightweight GPU crossfade/settle on internal route navigation
 * (respecting prefers-reduced-motion and avoiding initial Home preloader interference).
 */
export function PageTransitionCurtain({ children }: PageTransitionCurtainProps) {
  const { pathname } = useLocation();
  const normalizedPath = pathname.replace(/\/+$/, '') || '/';
  const wrapRef = useRef<HTMLDivElement>(null);
  const prevPathRef = useRef<string>(normalizedPath);

  useLayoutEffect(() => {
    const el = wrapRef.current;
    const prev = prevPathRef.current;
    prevPathRef.current = normalizedPath;

    if (!el || prev === normalizedPath) return;
    if (document.documentElement.dataset.curtainActive === '1') return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const tween = gsap.fromTo(
      el,
      { opacity: 0.25, y: 12 },
      {
        opacity: 1,
        y: 0,
        duration: 0.34,
        ease: 'power2.out',
        clearProps: 'transform,opacity',
      },
    );

    return () => {
      tween.kill();
    };
  }, [normalizedPath]);

  return (
    <div ref={wrapRef} className="page-route-stage">
      {children}
    </div>
  );
}

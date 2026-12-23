import { type ReactNode, useEffect, useRef, useState } from 'react';
import { PortfolioFooter } from './PortfolioFooter';

export interface CurtainFooterShellProps {
  children: ReactNode;
}

/**
 * Shared sticky bottom curtain-reveal stage matching the Home page footer
 * container so subpages (e.g. View Project) inherit the exact same full
 * cinematic footer and scroll-driven curtain lift.
 */
export function CurtainFooterShell({ children }: CurtainFooterShellProps) {
  const upperCurtainRef = useRef<HTMLDivElement>(null);
  const footerSlotRef = useRef<HTMLDivElement>(null);
  const [isCurtainActive, setIsCurtainActive] = useState(() =>
    typeof window !== 'undefined'
      ? window.matchMedia('(min-width: 1024px) and (min-height: 700px)').matches &&
        !window.matchMedia('(prefers-reduced-motion: reduce)').matches
      : false
  );

  // Enable sticky bottom Curtain-Reveal mode only when viewport comfortably fits the full Footer
  useEffect(() => {
    const slotEl = footerSlotRef.current;
    if (!slotEl) return;

    const desktopMq = window.matchMedia('(min-width: 1024px) and (min-height: 700px)');
    const reducedMq = window.matchMedia('(prefers-reduced-motion: reduce)');

    const evaluateCurtain = () => {
      const fitsViewport = slotEl.offsetHeight <= window.innerHeight + 2;
      setIsCurtainActive(desktopMq.matches && !reducedMq.matches && fitsViewport);
    };

    evaluateCurtain();
    const resizeObserver = new ResizeObserver(evaluateCurtain);
    resizeObserver.observe(slotEl);
    desktopMq.addEventListener('change', evaluateCurtain);
    reducedMq.addEventListener('change', evaluateCurtain);
    window.addEventListener('resize', evaluateCurtain);

    return () => {
      resizeObserver.disconnect();
      desktopMq.removeEventListener('change', evaluateCurtain);
      reducedMq.removeEventListener('change', evaluateCurtain);
      window.removeEventListener('resize', evaluateCurtain);
    };
  }, []);

  return (
    <div className="curtain-stage relative z-10 text-[var(--f-fg)]">
      <div ref={upperCurtainRef} className="upper-curtain-wrapper">
        {children}
      </div>

      <div
        ref={footerSlotRef}
        className={`footer-curtain-slot${isCurtainActive ? ' is-curtain-ready' : ''}`}
      >
        <PortfolioFooter
          variant="full"
          curtainTriggerRef={upperCurtainRef}
          isCurtainActive={isCurtainActive}
        />
      </div>
    </div>
  );
}

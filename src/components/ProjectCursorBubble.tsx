import { type RefObject, useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ArrowDiagonalIcon } from './ArrowDiagonalIcon';

interface ProjectCursorBubbleProps {
  containerRef: RefObject<HTMLElement | null>;
}

/**
 * Frosted glassmorphism "View project" cursor bubble shown while hovering
 * project preview panes on desktop fine-pointer devices. Mutates transform
 * directly on the DOM node via gsap.ticker to avoid React re-renders.
 */
export function ProjectCursorBubble({ containerRef }: ProjectCursorBubbleProps) {
  const cursorRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const cursorEl = cursorRef.current;
    const containerEl = containerRef.current;
    if (!cursorEl || !containerEl) return;

    const finePointerMq = window.matchMedia('(hover: hover) and (pointer: fine)');
    const reducedMotionMq = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (!finePointerMq.matches) return;

    let isActive = false;
    let targetX = -200;
    let targetY = -200;
    let currentX = -200;
    let currentY = -200;

    const setActive = (nextActive: boolean) => {
      if (isActive === nextActive) return;
      isActive = nextActive;
      cursorEl.classList.toggle('is-active', nextActive);
    };

    const resolveHoverState = (clientX: number, clientY: number) => {
      const hit = document.elementFromPoint(clientX, clientY);
      const trigger = hit?.closest('[data-project-cursor="view"]');
      return Boolean(trigger && containerEl.contains(trigger));
    };

    const onPointerMove = (event: PointerEvent) => {
      targetX = event.clientX;
      targetY = event.clientY;

      const overPreview = resolveHoverState(targetX, targetY);
      if (overPreview && !isActive) {
        currentX = targetX;
        currentY = targetY;
        cursorEl.style.transform = `translate3d(${currentX.toFixed(1)}px, ${currentY.toFixed(1)}px, 0)`;
      }
      setActive(overPreview);
    };

    const onScroll = () => {
      if (!isActive) return;
      setActive(resolveHoverState(targetX, targetY));
    };

    const onDocumentLeave = () => setActive(false);

    const tick = () => {
      if (!isActive) return;
      const factor = reducedMotionMq.matches ? 1 : 0.24;
      currentX += (targetX - currentX) * factor;
      currentY += (targetY - currentY) * factor;
      cursorEl.style.transform = `translate3d(${currentX.toFixed(2)}px, ${currentY.toFixed(2)}px, 0)`;
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('scroll', onScroll, { passive: true });
    document.addEventListener('mouseleave', onDocumentLeave);
    gsap.ticker.add(tick);

    return () => {
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('scroll', onScroll);
      document.removeEventListener('mouseleave', onDocumentLeave);
      gsap.ticker.remove(tick);
      setActive(false);
    };
  }, [containerRef]);

  return (
    <div ref={cursorRef} className="project-cursor" aria-hidden="true">
      <span className="project-cursor-inner">
        <ArrowDiagonalIcon size={13} className="shrink-0 text-white" />
        <span className="text-[11px] font-semibold leading-[1.15] tracking-[-0.01em] text-white">
          View project
        </span>
      </span>
    </div>
  );
}

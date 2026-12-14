import { type RefObject, useEffect, useRef } from 'react';
import gsap from 'gsap';
import type { ExperienceAchievementItem } from '../data/portfolio';

interface ExperienceCursorPreviewProps {
  containerRef: RefObject<HTMLElement | null>;
  items: readonly ExperienceAchievementItem[];
  activeIndex: number | null;
}

/**
 * Floating cursor-tracked preview card modeled on ashishtewari.in's .prev mechanics:
 * smooth 0.14 ticker lerp, +44px horizontal offset so hovered titles stay unobstructed,
 * velocity-clamped tilt (-8deg..8deg), and opacity + scale(1.08 -> 1) crossfade.
 */
export function ExperienceCursorPreview({
  containerRef,
  items,
  activeIndex,
}: ExperienceCursorPreviewProps) {
  const prevRef = useRef<HTMLDivElement>(null);
  const activeIndexRef = useRef<number | null>(activeIndex);
  activeIndexRef.current = activeIndex;

  useEffect(() => {
    const prevEl = prevRef.current;
    const containerEl = containerRef.current;
    if (!prevEl || !containerEl) return;

    const desktopFineMq = window.matchMedia(
      '(hover: hover) and (pointer: fine) and (min-width: 1000px)'
    );
    const reducedMotionMq = window.matchMedia('(prefers-reduced-motion: reduce)');

    let targetX = 0;
    let targetY = 0;
    let currentX = 0;
    let currentY = 0;
    let initialized = false;
    let active = false;

    const onPointerEnter = (event: PointerEvent) => {
      targetX = event.clientX;
      targetY = event.clientY;
      currentX = targetX;
      currentY = targetY;
      initialized = true;
    };

    const onPointerMove = (event: PointerEvent) => {
      targetX = event.clientX;
      targetY = event.clientY;
      if (!initialized) {
        currentX = targetX;
        currentY = targetY;
        initialized = true;
      }
    };

    const tick = () => {
      const isVisible = activeIndexRef.current !== null;
      if (!isVisible && getComputedStyle(prevEl).opacity === '0') return;
      if (!initialized) return;

      const deltaX = targetX - currentX;
      currentX += deltaX * 0.14;
      currentY += (targetY - currentY) * 0.14;

      const width = prevEl.offsetWidth || 320;
      const height = prevEl.offsetHeight || 200;
      const maxX = Math.max(20, window.innerWidth - width - 20);
      const maxY = Math.max(16, window.innerHeight - height - 16);

      const posX = Math.min(Math.max(20, currentX - width * 0.2), maxX);
      const aboveY = currentY - height - 24;
      const posY = aboveY >= 20 ? aboveY : Math.min(currentY + 28, maxY);
      const tilt = gsap.utils.clamp(-8, 8, deltaX * 0.05);

      prevEl.style.transform = `translate3d(${posX.toFixed(2)}px, ${posY.toFixed(2)}px, 0) rotate(${tilt.toFixed(2)}deg)`;
    };

    const attach = () => {
      if (active) return;
      active = true;
      containerEl.addEventListener('pointerenter', onPointerEnter, { passive: true });
      window.addEventListener('pointermove', onPointerMove, { passive: true });
      gsap.ticker.add(tick);
    };

    const detach = () => {
      if (!active) return;
      active = false;
      containerEl.removeEventListener('pointerenter', onPointerEnter);
      window.removeEventListener('pointermove', onPointerMove);
      gsap.ticker.remove(tick);
      prevEl.style.transform = '';
    };

    const syncListeners = () => {
      if (desktopFineMq.matches && !reducedMotionMq.matches) {
        attach();
      } else {
        detach();
      }
    };

    syncListeners();
    desktopFineMq.addEventListener('change', syncListeners);
    reducedMotionMq.addEventListener('change', syncListeners);

    return () => {
      desktopFineMq.removeEventListener('change', syncListeners);
      reducedMotionMq.removeEventListener('change', syncListeners);
      detach();
    };
  }, [containerRef]);

  return (
    <div
      ref={prevRef}
      className={`exp-prev${activeIndex !== null ? ' on' : ''}`}
      aria-hidden="true"
    >
      {items.map((item, index) => (
        <img
          key={item.id}
          src={item.previewImage.src}
          alt=""
          width={item.previewImage.width}
          height={item.previewImage.height}
          loading="eager"
          decoding="async"
          draggable={false}
          className={activeIndex === index ? 'on' : undefined}
        />
      ))}
    </div>
  );
}

import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import type { GalleryItem } from '../data/portfolio';

interface ProjectUTrackProps {
  items: readonly GalleryItem[];
  isDismissed?: boolean;
  stepImpulseKey?: number;
}

const POOL_SIZE = 13;
const HALF_POOL = Math.floor(POOL_SIZE / 2);
const BASE_SLOTS_PER_SEC = 0.46;
const HOVER_RATE_MULTIPLIER = 0.16;
const STEP_IMPULSE_VEL = 0.92;
const EXIT_IMPULSE_VEL = 1.65;

function wrapModulo(index: number, length: number): number {
  if (length <= 0) return 0;
  return ((index % length) + length) % length;
}

function clamp01(value: number): number {
  return Math.max(0, Math.min(1, value));
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = clamp01((x - edge0) / Math.max(0.0001, edge1 - edge0));
  return t * t * (3 - 2 * t);
}

/**
 * Concave 3D cylindrical gallery carousel inspired by Oddy's Lead Funnel showcase.
 * - Renders strictly the portfolio's gallery posters (thumbSrc), edge-to-edge.
 * - Zero text overlays, zero borders, zero drop shadows, zero per-image hover effects.
 * - Continuous left-to-right drift at calm reference velocity; eases smoothly slower
 *   while the pointer rests over the strip.
 * - Outer wing cards angle inward with optical blur + opacity falloff into Obsidian (#0A0808)
 *   plus stepped backdrop-filter edge blur slices (zero CSS gradients).
 */
export function ProjectUTrack({
  items,
  isDismissed = false,
  stepImpulseKey = 0,
}: ProjectUTrackProps) {
  const viewportRef = useRef<HTMLElement>(null);
  const slotRefs = useRef<(HTMLDivElement | null)[]>([]);
  const imgRefs = useRef<(HTMLImageElement | null)[]>([]);
  const prevItemIdxRef = useRef<number[]>(new Array(POOL_SIZE).fill(-1));

  // Animation state held outside React render cycle for locked 60fps compositing
  // Start inside Waves 1-4 so the opening arc displays diverse projects instead of 5 consecutive Prosoda slides
  const phaseRef = useRef(18);
  const rateRef = useRef(1);
  const targetRateRef = useRef(1);
  const impulseVelRef = useRef(0);
  const dismissedRef = useRef(isDismissed);
  const prevStepKeyRef = useRef(stepImpulseKey);

  const [reducedMotion, setReducedMotion] = useState(() =>
    typeof window !== 'undefined'
      ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
      : false,
  );

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = (event: MediaQueryListEvent) => setReducedMotion(event.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  // Passively warm gallery poster thumbnails so slot recycling never pops in
  useEffect(() => {
    if (!items.length) return;
    const preloaded: HTMLImageElement[] = [];
    for (const item of items) {
      const img = new Image();
      img.decoding = 'async';
      img.src = item.thumbSrc;
      preloaded.push(img);
    }
    return () => {
      preloaded.length = 0;
    };
  }, [items]);

  // Kinetic arc impulse when advancing to the next funnel step
  useEffect(() => {
    if (prevStepKeyRef.current === stepImpulseKey) return;
    prevStepKeyRef.current = stepImpulseKey;
    if (reducedMotion || isDismissed) return;
    impulseVelRef.current = Math.min(2.2, impulseVelRef.current + STEP_IMPULSE_VEL);
  }, [isDismissed, reducedMotion, stepImpulseKey]);

  // Smooth Oddy-style departure burst & collapse on form submission
  useEffect(() => {
    const prevDismissed = dismissedRef.current;
    dismissedRef.current = isDismissed;
    if (prevDismissed === isDismissed) return;

    const el = viewportRef.current;
    if (!el) return;

    gsap.killTweensOf(el);

    if (isDismissed) {
      if (reducedMotion) {
        gsap.to(el, {
          opacity: 0,
          height: 0,
          duration: 0.25,
          ease: 'power2.out',
          overflow: 'hidden',
        });
        return;
      }

      impulseVelRef.current = Math.max(impulseVelRef.current, EXIT_IMPULSE_VEL);
      const tl = gsap.timeline();
      tl.to(el, {
        opacity: 0,
        y: 26,
        filter: 'blur(8px)',
        duration: 0.42,
        ease: 'power3.in',
      }).to(
        el,
        {
          height: 0,
          duration: 0.34,
          ease: 'power3.inOut',
        },
        0.18,
      );
      return;
    }

    // Restore cleanly on "New message"
    impulseVelRef.current = 0;
    gsap.set(el, { clearProps: 'height,overflow' });
    gsap.fromTo(
      el,
      {
        opacity: 0,
        y: reducedMotion ? 0 : 18,
        filter: reducedMotion ? 'none' : 'blur(6px)',
      },
      {
        opacity: 1,
        y: 0,
        filter: 'blur(0px)',
        duration: reducedMotion ? 0.2 : 0.56,
        ease: 'power3.out',
        clearProps: 'filter,transform,opacity',
      },
    );
  }, [isDismissed, reducedMotion]);

  // Locked rAF 3D concave cylindrical projection loop
  useEffect(() => {
    if (reducedMotion || !items.length) return;
    const viewportEl = viewportRef.current;
    if (!viewportEl) return;

    let rafId = 0;
    let lastTime = performance.now();
    let viewportWidth = viewportEl.clientWidth || window.innerWidth;

    const resizeObserver =
      typeof ResizeObserver !== 'undefined'
        ? new ResizeObserver(() => {
            viewportWidth = viewportEl.clientWidth || window.innerWidth;
          })
        : null;
    resizeObserver?.observe(viewportEl);

    const renderFrame = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;

      // Smooth deceleration on hover, smooth return on leave
      const lerpFactor = 1 - Math.exp(-dt * 4.4);
      rateRef.current += (targetRateRef.current - rateRef.current) * lerpFactor;

      // Exponentially decay step/submit velocity impulses
      impulseVelRef.current *= Math.exp(-dt * 3.8);
      if (impulseVelRef.current < 0.003) impulseVelRef.current = 0;

      // Drift left-to-right identically to Oddy's lead-funnel video
      const velocity = BASE_SLOTS_PER_SEC * rateRef.current + impulseVelRef.current;
      phaseRef.current += velocity * dt;

      const isCompact = viewportWidth < 768;
      const isTablet = viewportWidth >= 768 && viewportWidth < 1120;
      const radius = isCompact
        ? Math.max(360, viewportWidth * 0.98)
        : Math.max(780, viewportWidth * 0.68);
      const angleStep = isCompact ? 0.5 : isTablet ? 0.305 : 0.278;
      const perspectivePx = isCompact ? 760 : 920;
      const centerPushZ = isCompact ? 112 : 142;
      const halfVisX = viewportWidth * (isCompact ? 0.62 : 0.52);

      const baseSlot = Math.floor(phaseRef.current);
      const frac = phaseRef.current - baseSlot;

      for (let i = 0; i < POOL_SIZE; i++) {
        const slotEl = slotRefs.current[i];
        const imgEl = imgRefs.current[i];
        if (!slotEl || !imgEl) continue;

        const slotOffset = i - HALF_POOL; // -6 .. +6
        const relSlot = slotOffset + frac;
        const theta = relSlot * angleStep;

        // Swap recycled offscreen slots smoothly through all 35 gallery posters
        const itemIdx = wrapModulo(slotOffset - baseSlot, items.length);
        if (prevItemIdxRef.current[i] !== itemIdx) {
          prevItemIdxRef.current[i] = itemIdx;
          const nextItem = items[itemIdx];
          if (imgEl.getAttribute('src') !== nextItem.thumbSrc) {
            imgEl.src = nextItem.thumbSrc;
          }
          const isPortrait = nextItem.image.height > nextItem.image.width;
          imgEl.classList.toggle('funnel-utrack-img--top', isPortrait);
        }

        // Hide rear-facing cylinder slots cleanly
        const absTheta = Math.abs(theta);
        if (absTheta > 1.38) {
          slotEl.style.opacity = '0';
          slotEl.style.visibility = 'hidden';
          continue;
        }

        // Tight concave cylinder coordinates: even ~22-28px gaps with center recessed and flanks sweeping forward
        const x = Math.sin(theta) * radius;
        const z = (1 - Math.cos(theta)) * radius * 0.56 - centerPushZ;
        const rotateYDeg = Math.max(-62, Math.min(62, -(theta * 180) / Math.PI * 1.18));
        const absNormX = Math.abs(x) / Math.max(1, halfVisX);

        // Lush seamless optical depth-of-field blur, dim, and fade into Obsidian (zero seams, zero CSS gradients)
        const blurMid = smoothstep(0.34, 0.72, absNormX) * 5.8;
        const blurEdge = smoothstep(0.68, 1.03, absNormX) * 16.5;
        const totalBlur = blurMid + blurEdge;

        const opacityFade = 1 - smoothstep(0.46, 1.02, absNormX);
        const subtleDim = 1 - smoothstep(0.42, 1.02, absNormX) * 0.68;

        if (opacityFade <= 0.01) {
          slotEl.style.opacity = '0';
          slotEl.style.visibility = 'hidden';
          continue;
        }

        slotEl.style.visibility = 'visible';
        slotEl.style.opacity = opacityFade.toFixed(3);
        slotEl.style.zIndex = String(Math.round(100 - absTheta * 35));
        slotEl.style.transform = `translate(-50%, -50%) perspective(${perspectivePx}px) translate3d(${x.toFixed(1)}px, 0px, ${z.toFixed(1)}px) rotateY(${rotateYDeg.toFixed(2)}deg)`;
        slotEl.style.filter =
          totalBlur > 0.15
            ? `blur(${totalBlur.toFixed(2)}px) brightness(${subtleDim.toFixed(3)})`
            : `brightness(${subtleDim.toFixed(3)})`;
      }

      rafId = window.requestAnimationFrame(renderFrame);
    };

    rafId = window.requestAnimationFrame(renderFrame);

    return () => {
      window.cancelAnimationFrame(rafId);
      resizeObserver?.disconnect();
    };
  }, [items, reducedMotion]);

  if (reducedMotion) {
    return (
      <section
        ref={viewportRef}
        data-contact-utrack
        aria-hidden="true"
        className="funnel-utrack-static"
      >
        {items.slice(0, 7).map((item) => {
          const isPortrait = item.image.height > item.image.width;
          return (
            <div key={item.id} className="funnel-utrack-static-card">
              <img
                src={item.thumbSrc}
                alt=""
                width={item.image.width}
                height={item.image.height}
                loading="eager"
                decoding="sync"
                draggable={false}
                className={`funnel-utrack-img${isPortrait ? ' funnel-utrack-img--top' : ''}`}
              />
            </div>
          );
        })}
      </section>
    );
  }

  return (
    <section
      ref={viewportRef}
      data-contact-utrack
      aria-hidden="true"
      onPointerEnter={() => {
        targetRateRef.current = HOVER_RATE_MULTIPLIER;
      }}
      onPointerLeave={() => {
        targetRateRef.current = 1;
      }}
      className="funnel-utrack-viewport"
    >
      <div className="funnel-utrack-stage">
        {Array.from({ length: POOL_SIZE }, (_, idx) => {
          const initialItem = items[wrapModulo(idx - HALF_POOL, items.length)];
          const isPortrait = initialItem.image.height > initialItem.image.width;
          return (
            <div
              key={idx}
              ref={(el) => {
                slotRefs.current[idx] = el;
              }}
              className="funnel-utrack-card"
            >
              <img
                ref={(el) => {
                  imgRefs.current[idx] = el;
                }}
                src={initialItem.thumbSrc}
                alt=""
                width={initialItem.image.width}
                height={initialItem.image.height}
                loading="eager"
                decoding="sync"
                draggable={false}
                className={`funnel-utrack-img${isPortrait ? ' funnel-utrack-img--top' : ''}`}
              />
            </div>
          );
        })}
      </div>
    </section>
  );
}

import { useEffect, useMemo, useRef, useState } from 'react';
import gsap from 'gsap';
import { Link } from 'react-router-dom';
import type { ProjectSummary } from '../data/portfolio';

interface ProjectUTrackProps {
  projects: readonly ProjectSummary[];
  isDismissed?: boolean;
}

/** Crisp obsidian-framed visual preview tailored to desktop, mobile trio, or IoT captures. */
function UTrackCardMedia({ project }: { project: ProjectSummary }) {
  if (project.previewLayout === 'mobile-trio') {
    const trio = project.screenshots.slice(0, 3);
    return (
      <div className="grid h-full w-full grid-cols-3 items-center gap-1.5 p-2.5">
        {trio.map((shot, idx) => (
          <div
            key={shot.src}
            className={`relative aspect-[9/19] w-full overflow-hidden rounded-[2px] bg-[#0a0402] shadow-[0_10px_24px_rgba(10,4,2,0.85)] ${
              idx === 1 ? '-translate-y-1' : 'translate-y-0.5 opacity-95'
            }`}
          >
            <img
              src={shot.src}
              alt=""
              width={shot.width}
              height={shot.height}
              loading="eager"
              decoding="async"
              draggable={false}
              className="h-full w-full select-none object-cover object-top"
            />
          </div>
        ))}
      </div>
    );
  }

  if (project.previewLayout === 'hybrid-iot') {
    const [phiShot, , , hardwareShot] = project.screenshots;
    return (
      <div className="grid h-full w-full grid-cols-[minmax(0,0.85fr)_minmax(0,1.35fr)] items-center gap-2 p-2.5">
        {phiShot && (
          <div className="relative aspect-[9/19] w-full overflow-hidden rounded-[2px] bg-[#0a0402] shadow-[0_10px_24px_rgba(10,4,2,0.85)]">
            <img
              src={phiShot.src}
              alt=""
              width={phiShot.width}
              height={phiShot.height}
              loading="eager"
              decoding="async"
              draggable={false}
              className="h-full w-full select-none object-cover object-top"
            />
          </div>
        )}
        {hardwareShot && (
          <div className="relative aspect-[4/3] w-full overflow-hidden rounded-[2px] bg-[#0a0402] shadow-[0_10px_24px_rgba(10,4,2,0.85)]">
            <img
              src={hardwareShot.src}
              alt=""
              width={hardwareShot.width}
              height={hardwareShot.height}
              loading="eager"
              decoding="async"
              draggable={false}
              className="h-full w-full select-none object-cover"
            />
          </div>
        )}
      </div>
    );
  }

  const primary = project.screenshots[0];
  return (
    <img
      src={primary.src}
      alt=""
      width={primary.width}
      height={primary.height}
      loading="eager"
      decoding="async"
      draggable={false}
      className={`h-full w-full select-none object-cover ${
        project.framelessStage ? 'object-center' : 'object-top'
      }`}
    />
  );
}

/**
 * Pixel-calibrated concave 3D cylindrical U-curve project track.
 * Drives transform, blur, and opacity directly on card DOM nodes via gsap.ticker
 * (zero per-frame React re-renders) while honoring reduced-motion & keyboard focus.
 */
export function ProjectUTrack({ projects, isDismissed = false }: ProjectUTrackProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const viewportRef = useRef<HTMLDivElement>(null);
  const slotRefs = useRef<(HTMLDivElement | null)[]>([]);
  const prevDismissedRef = useRef(isDismissed);
  const [isHovered, setIsHovered] = useState(false);
  const [hoveredSlot, setHoveredSlot] = useState<number | null>(null);

  // Duplicate the 6 featured projects into 12 angular ring slots for seamless infinite wraparound
  const trackItems = useMemo(
    () =>
      [...projects, ...projects].map((project, slotIdx) => ({
        project,
        slotIdx,
        isDuplicate: slotIdx >= projects.length,
      })),
    [projects]
  );

  const motionStateRef = useRef({
    offset: 0,
    speedFactor: 1,
    targetSpeedFactor: 1,
    stageWidth: 1280,
    hoveredSlot: null as number | null,
    reducedMotion: false,
  });

  // Smooth blur-collapse dismiss when submission is accepted (landing entrance handled by ContactPage)
  useEffect(() => {
    if (prevDismissedRef.current === isDismissed) return;
    prevDismissedRef.current = isDismissed;

    const el = sectionRef.current;
    if (!el) return;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (isDismissed) {
      if (reducedMotion) {
        gsap.set(el, { opacity: 0, height: 0, paddingTop: 0, paddingBottom: 0, overflow: 'hidden' });
        return;
      }
      gsap.to(el, {
        opacity: 0,
        filter: 'blur(10px)',
        height: 0,
        paddingTop: 0,
        paddingBottom: 0,
        duration: 0.48,
        ease: 'power3.inOut',
        overwrite: 'auto',
      });
    } else {
      gsap.set(el, { clearProps: 'height,paddingTop,paddingBottom,overflow' });
      gsap.to(el, {
        opacity: 1,
        filter: 'blur(0px)',
        duration: reducedMotion ? 0.15 : 0.45,
        ease: 'power3.out',
        overwrite: 'auto',
      });
    }
  }, [isDismissed]);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const syncMotion = () => {
      motionStateRef.current.reducedMotion = mq.matches;
    };
    syncMotion();
    mq.addEventListener('change', syncMotion);
    return () => mq.removeEventListener('change', syncMotion);
  }, []);

  useEffect(() => {
    motionStateRef.current.hoveredSlot = hoveredSlot;
    motionStateRef.current.targetSpeedFactor = isHovered ? 0.14 : 1;
  }, [hoveredSlot, isHovered]);

  useEffect(() => {
    const viewportEl = viewportRef.current;
    if (!viewportEl) return;

    const updateWidth = () => {
      motionStateRef.current.stageWidth = viewportEl.clientWidth || window.innerWidth;
    };
    updateWidth();

    const observer = new ResizeObserver(updateWidth);
    observer.observe(viewportEl);

    const totalSlots = trackItems.length;
    const baseSpeedCyclesPerSec = 0.036;
    let lastTime = performance.now();

    const applyLayout = () => {
      const state = motionStateRef.current;
      const w = state.stageWidth;
      const isCompact = w < 640;
      const visibleHalfSpan = 0.285;
      const maxAngleRad = 0.94; // ~54 deg concave half-arc
      const arcRadiusX = isCompact
        ? Math.max(w * 0.64, 235)
        : Math.min(Math.max(w * 0.56, 460), 860);
      const wingDipPx = isCompact ? 20 : 44;
      const depthRatio = isCompact ? 0.58 : 0.86; // ~1.54x outer wing scale vs center on desktop

      for (let i = 0; i < totalSlots; i++) {
        const node = slotRefs.current[i];
        if (!node) continue;

        let rel = ((i / totalSlots + state.offset) % 1 + 1) % 1;
        if (rel >= 0.5) rel -= 1;

        const u = rel / visibleHalfSpan;
        if (Math.abs(u) > 1.26) {
          node.style.opacity = '0';
          node.style.visibility = 'hidden';
          node.style.pointerEvents = 'none';
          continue;
        }

        const clampedU = Math.max(-1.12, Math.min(1.12, u));
        const theta = clampedU * maxAngleRad;
        const cosTheta = Math.cos(theta);
        const sinTheta = Math.sin(theta);

        const perspScale = 1 / Math.max(0.55, 1 - depthRatio * (1 - cosTheta));
        const xPx = sinTheta * arcRadiusX * (0.78 + 0.22 * perspScale);
        const yPx = (1 - cosTheta) * wingDipPx;
        const rotYDeg = -((theta * 180) / Math.PI) * (isCompact ? 0.68 : 0.82);

        const edgeT = Math.max(0, (Math.abs(u) - 0.54) / 0.52);
        const isCurrentHover = state.hoveredSlot === i;
        const baseOpacity = Math.max(0, 1 - Math.pow(edgeT, 1.38));
        const blurPx = state.reducedMotion
          ? 0
          : Math.min(14, Math.pow(edgeT, 1.25) * 14) * (isCurrentHover ? 0.35 : 1);

        node.style.visibility = baseOpacity <= 0.01 ? 'hidden' : 'visible';
        node.style.pointerEvents = baseOpacity > 0.14 ? 'auto' : 'none';
        node.style.opacity = baseOpacity.toFixed(3);
        node.style.zIndex = String(isCurrentHover ? 90 : Math.round(40 + Math.abs(u) * 24));
        node.style.filter = blurPx > 0.15 ? `blur(${blurPx.toFixed(2)}px)` : 'none';
        node.style.transform = state.reducedMotion
          ? `translate3d(${xPx.toFixed(2)}px, ${yPx.toFixed(2)}px, 0) scale(${(0.95 + 0.18 * (1 - cosTheta)).toFixed(4)})`
          : `translate3d(${xPx.toFixed(2)}px, ${yPx.toFixed(2)}px, 0) perspective(920px) rotateY(${rotYDeg.toFixed(2)}deg) scale(${perspScale.toFixed(4)})`;
      }
    };

    const tick = () => {
      const now = performance.now();
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      const state = motionStateRef.current;
      if (!state.reducedMotion && !isDismissed) {
        state.speedFactor += (state.targetSpeedFactor - state.speedFactor) * 0.08;
        state.offset = (state.offset + baseSpeedCyclesPerSec * state.speedFactor * dt) % 1;
      }
      applyLayout();
    };

    applyLayout();
    gsap.ticker.add(tick);

    return () => {
      observer.disconnect();
      gsap.ticker.remove(tick);
    };
  }, [isDismissed, trackItems.length]);

  const focusSlotIntoCenter = (slotIdx: number) => {
    const totalSlots = trackItems.length;
    const targetOffset = (((-slotIdx / totalSlots) % 1) + 1) % 1;
    motionStateRef.current.offset = targetOffset;
  };

  return (
    <section
      ref={sectionRef}
      data-contact-utrack
      aria-label="Featured projects showcase track"
      aria-hidden={isDismissed}
      className={`ucurve-viewport relative pb-6 pt-2 sm:pb-8 ${isDismissed ? 'pointer-events-none' : ''}`}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => {
        setIsHovered(false);
        setHoveredSlot(null);
      }}
    >
      <div
        ref={viewportRef}
        className="relative mx-auto flex h-[184px] w-full items-center justify-center sm:h-[224px] lg:h-[244px]"
      >
        {trackItems.map(({ project, slotIdx, isDuplicate }) => (
          <div
            key={`${project.id}-${slotIdx}`}
            ref={(el) => {
              slotRefs.current[slotIdx] = el;
            }}
            aria-hidden={isDuplicate ? true : undefined}
            className="absolute left-1/2 top-1/2 -ml-[68px] -mt-[44px] will-change-[transform,opacity,filter] sm:-ml-[104px] sm:-mt-[66px]"
          >
            <Link
              to={`/projects/${project.id}`}
              tabIndex={isDuplicate || isDismissed ? -1 : 0}
              aria-label={`View ${project.title} case study`}
              onMouseEnter={() => setHoveredSlot(slotIdx)}
              onMouseLeave={() => setHoveredSlot((curr) => (curr === slotIdx ? null : curr))}
              onFocus={() => {
                setIsHovered(true);
                setHoveredSlot(slotIdx);
                focusSlotIntoCenter(slotIdx);
              }}
              onBlur={() => {
                setIsHovered(false);
                setHoveredSlot(null);
              }}
              className="ucurve-card-link group block no-underline"
            >
              <div
                className={`ucurve-card-surface ${
                  slotIdx % 2 === 1 ? 'ucurve-card-surface--even' : ''
                } relative h-[88px] w-[136px] overflow-hidden sm:h-[132px] sm:w-[208px]`}
              >
                <UTrackCardMedia project={project} />

                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#0A0808]/95 via-[#0A0808]/60 to-transparent px-2.5 pb-1.5 pt-5"
                >
                  <p className="truncate text-[9px] font-medium uppercase tracking-[0.12em] text-[var(--about-eyebrow-ink)] sm:text-[10px]">
                    {project.category}
                  </p>
                  <p className="truncate text-[11px] font-semibold leading-tight tracking-[-0.015em] text-white sm:text-[12px]">
                    {project.title}
                  </p>
                </div>
              </div>
            </Link>
          </div>
        ))}
      </div>
    </section>
  );
}

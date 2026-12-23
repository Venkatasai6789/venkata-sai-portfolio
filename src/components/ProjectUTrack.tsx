import { useEffect, useMemo, useRef } from 'react';
import gsap from 'gsap';
import type { ProjectSummary } from '../data/portfolio';

interface ProjectUTrackProps {
  projects: readonly ProjectSummary[];
  isDismissed?: boolean;
}

/** Flush edge-to-edge project visual with zero text overlays, zero borders, and zero hover states. */
function StripCardMedia({ project }: { project: ProjectSummary }) {
  if (project.previewLayout === 'mobile-trio') {
    const trio = project.screenshots.slice(0, 3);
    return (
      <div className="grid h-full w-full grid-cols-3 gap-[2px] bg-[var(--prim-hero-alabaster)]">
        {trio.map((shot) => (
          <div key={shot.src} className="relative h-full w-full overflow-hidden">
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
 * Serene, slow, side-scrolling ambient image strip at the bottom of the light Contact page.
 * Pure visual showcase: zero text overlays, zero UI chrome, zero edge gradients, zero hover effects.
 */
export function ProjectUTrack({ projects, isDismissed = false }: ProjectUTrackProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const prevDismissedRef = useRef(isDismissed);

  const trackItems = useMemo(
    () =>
      [...projects, ...projects].map((project, idx) => ({
        project,
        key: `${project.id}-${idx}`,
      })),
    [projects],
  );

  // Clean collapse when submission is accepted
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
        height: 0,
        paddingTop: 0,
        paddingBottom: 0,
        duration: 0.44,
        ease: 'power3.inOut',
        overwrite: 'auto',
      });
    } else {
      gsap.set(el, { clearProps: 'height,paddingTop,paddingBottom,overflow' });
      gsap.to(el, {
        opacity: 1,
        duration: reducedMotion ? 0.15 : 0.42,
        ease: 'power3.out',
        overwrite: 'auto',
      });
    }
  }, [isDismissed]);

  return (
    <section
      ref={sectionRef}
      data-contact-utrack
      aria-hidden="true"
      className="contact-marquee-viewport pb-6 pt-3 sm:pb-8 sm:pt-4"
    >
      <div className="contact-marquee-track">
        {trackItems.map(({ project, key }) => (
          <div
            key={key}
            className="mr-3 aspect-[4/3] h-[clamp(108px,14svh,164px)] shrink-0 overflow-hidden rounded-[var(--radius-sm)] bg-[var(--prim-hero-stone)] sm:mr-4"
          >
            <StripCardMedia project={project} />
          </div>
        ))}
      </div>
    </section>
  );
}

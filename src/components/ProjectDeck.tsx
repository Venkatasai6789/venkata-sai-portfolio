import { useLayoutEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Link } from 'react-router-dom';
import type { ProjectSummary } from '../data/portfolio';
import { ArrowDiagonalIcon } from './ArrowDiagonalIcon';

gsap.registerPlugin(ScrollTrigger);

/** Multi-device / desktop / IoT visual preview stage inside a ProjectDeck card. */
export function ProjectPreviewStage({ project }: { project: ProjectSummary }) {
  if (project.previewLayout === 'mobile-trio') {
    const trio = project.screenshots.slice(0, 3);
    return (
      <div className="wkc-stage-media grid h-full w-full grid-cols-3 items-center gap-3 p-4 sm:gap-4 sm:p-7">
        {trio.map((shot, idx) => (
          <div
            key={shot.src}
            className={`relative aspect-[9/19] w-full overflow-hidden rounded-[var(--radius-sm)] bg-[#0a0402] shadow-[0_24px_48px_rgba(10,4,2,0.82)] ${
              idx === 1 ? '-translate-y-2.5 sm:-translate-y-4' : 'translate-y-1.5 opacity-95'
            }`}
          >
            <img
              src={shot.src}
              alt=""
              width={shot.width}
              height={shot.height}
              loading="lazy"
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
    const [phiShot, homeShot, , hardwareShot] = project.screenshots;
    const screens = [phiShot, homeShot].filter(Boolean);
    return (
      <div className="wkc-stage-media grid h-full w-full grid-cols-[minmax(0,1fr)_minmax(0,1fr)_minmax(0,1.18fr)] items-center gap-3 p-4 sm:gap-4 sm:p-6">
        {screens.map((shot, idx) => (
          <div
            key={shot.src}
            className={`relative aspect-[9/19] w-full overflow-hidden rounded-[var(--radius-sm)] bg-[#0a0402] shadow-[0_24px_48px_rgba(10,4,2,0.82)] ${
              idx === 0 ? '-translate-y-2' : 'translate-y-2 opacity-95'
            }`}
          >
            <img
              src={shot.src}
              alt=""
              width={shot.width}
              height={shot.height}
              loading="lazy"
              decoding="async"
              draggable={false}
              className="h-full w-full select-none object-cover object-top"
            />
          </div>
        ))}
        {hardwareShot && (
          <div className="relative aspect-[4/3] w-full overflow-hidden rounded-[var(--radius-sm)] bg-[#0a0402] shadow-[0_24px_48px_rgba(10,4,2,0.82)]">
            <img
              src={hardwareShot.src}
              alt=""
              width={hardwareShot.width}
              height={hardwareShot.height}
              loading="lazy"
              decoding="async"
              draggable={false}
              className="h-full w-full select-none object-cover"
            />
          </div>
        )}
      </div>
    );
  }

  if (project.framelessStage) {
    const primary = project.screenshots[0];
    return (
      <div className="wkc-stage-media h-full w-full">
        <img
          src={primary.src}
          alt=""
          width={primary.width}
          height={primary.height}
          loading="eager"
          decoding="async"
          draggable={false}
          className="h-full w-full select-none object-cover object-center"
        />
      </div>
    );
  }

  const primary = project.screenshots[0];
  const isThreeTwo = primary.width / primary.height < 1.55;
  return (
    <div className="wkc-stage-media flex h-full w-full items-center justify-center p-4 sm:p-6 lg:p-8">
      <div
        className={`relative max-h-full w-full max-w-full overflow-hidden rounded-[var(--radius-xs)] bg-[#0a0402] shadow-[0_32px_68px_-14px_rgba(10,4,2,0.88)] ${
          isThreeTwo ? 'aspect-[3/2]' : 'aspect-[16/10]'
        }`}
      >
        <img
          src={primary.src}
          alt=""
          width={primary.width}
          height={primary.height}
          loading="lazy"
          decoding="async"
          draggable={false}
          className="h-full w-full select-none object-contain object-center"
        />
      </div>
    </div>
  );
}

interface ProjectDeckProps {
  projects: readonly ProjectSummary[];
  className?: string;
}

/**
 * Sticky-stacking split project card deck shared by Selected Projects on Home
 * and Explore More Projects on Project Detail pages.
 */
export function ProjectDeck({ projects, className = 'mt-7 md:mt-8' }: ProjectDeckProps) {
  const deckRef = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const deckEl = deckRef.current;
    if (!deckEl) return;

    let cancelled = false;

    const ctx = gsap.context(() => {
      const mm = gsap.matchMedia();

      mm.add('(min-width: 1001px) and (prefers-reduced-motion: no-preference)', () => {
        const cards = gsap.utils.toArray<HTMLElement>('.wkc', deckEl);
        cards.forEach((card, index) => {
          const nextCard = cards[index + 1];
          if (!nextCard) return;

          const inner = card.querySelector<HTMLElement>('.wkc-in');
          const dim = card.querySelector<HTMLElement>('.wkc-dim');
          if (!inner || !dim) return;

          const triggerVars: ScrollTrigger.Vars = {
            trigger: nextCard,
            start: 'top bottom',
            end: 'top 84px',
            scrub: true,
          };

          gsap.to(inner, {
            scale: 0.93,
            ease: 'none',
            scrollTrigger: triggerVars,
          });

          gsap.to(dim, {
            opacity: 0.55,
            ease: 'none',
            scrollTrigger: triggerVars,
          });
        });
      });
    }, deckRef);

    document.fonts?.ready.then(() => {
      if (!cancelled) {
        ScrollTrigger.refresh();
      }
    });

    return () => {
      cancelled = true;
      ctx.revert();
    };
  }, [projects]);

  return (
    <div ref={deckRef} className={`wks ${className}`.trim()}>
      {projects.map((project) => (
        <article key={project.id} className="wkc">
          <Link
            to={`/projects/${project.id}`}
            aria-label={`View project: ${project.title}`}
            data-project-cursor="view"
            className={`wkc-in group${project.framelessStage ? ' wkc-in--frameless' : ''}`}
          >
            {/* Left Minimal Editorial Column */}
            <div className="wkc-tx">
              <div className="wkc-top">
                <span>{project.category}</span>
              </div>

              <div>
                <h3 className="wkc-title">{project.title}</h3>
                <p className="wkc-sec">{project.subtitle}</p>
                <p className="wkc-desc">{project.summary}</p>
                <ul className="wkc-tags" aria-label={`${project.title} technology stack`}>
                  {project.stack.map((tech) => (
                    <li key={tech}>{tech}</li>
                  ))}
                </ul>
              </div>

              <div className="wkc-bot">
                <div className="wkc-res">
                  <span className="wkc-res-label">{project.metricLabel}</span>
                  <b className="wkc-res-val">{project.metricValue}</b>
                </div>

                <span className="wkc-touch-cue" aria-hidden="true">
                  <span>View project</span>
                  <ArrowDiagonalIcon size={12} />
                </span>
              </div>
            </div>

            {/* Right Visual Preview Pane */}
            <div
              className={`wkc-img${project.framelessStage ? ' wkc-img--frameless' : ''}`}
              aria-hidden="true"
            >
              <ProjectPreviewStage project={project} />
            </div>

            <span className="wkc-dim" aria-hidden="true" />
          </Link>
        </article>
      ))}
    </div>
  );
}

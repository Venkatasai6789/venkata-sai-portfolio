import { useLayoutEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Link } from 'react-router-dom';
import type { ProjectSummary } from '../data/portfolio';
import { useCurtainTransition } from './CurtainTransitionProvider';

gsap.registerPlugin(ScrollTrigger);

/**
 * Project visual stage inside Selected Projects & Explore grids:
 * - desktop/hero captures fill the 4:3 preview pane flush edge-to-edge
 * - mobile-trio (MARGAURA) renders a flush 3-column vertical triptych matching 9:20 ratio inside 4:3
 */
export function ProjectPreviewStage({
  project,
  priority = false,
}: {
  project: ProjectSummary;
  priority?: boolean;
}) {
  if (project.previewLayout === 'mobile-trio') {
    const trio = project.screenshots.slice(0, 3);
    return (
      <div className="wkc-stage-media grid h-full w-full grid-cols-3 gap-[2px] bg-[var(--f-card-bg)]">
        {trio.map((shot) => (
          <div key={shot.src} className="relative h-full w-full overflow-hidden">
            <img
              src={shot.src}
              alt=""
              width={shot.width}
              height={shot.height}
              loading="eager"
              decoding="sync"
              fetchPriority={priority ? 'high' : undefined}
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
    <div className="wkc-stage-media h-full w-full">
      <img
        src={primary.src}
        alt=""
        width={primary.width}
        height={primary.height}
        loading="eager"
        decoding="sync"
        fetchPriority={priority ? 'high' : undefined}
        draggable={false}
        className="h-full w-full select-none object-cover object-center"
      />
    </div>
  );
}

interface ProjectDeckProps {
  projects: readonly ProjectSummary[];
  className?: string;
}

/**
 * Sticky-stacking borderless split card deck using flat surfaces, full-bleed
 * 4:3 hero thumbnails, clean typographic hierarchy, and frosted stage hover cursor.
 */
export function ProjectDeck({ projects, className = 'mt-8 md:mt-10' }: ProjectDeckProps) {
  const deckRef = useRef<HTMLDivElement>(null);
  const { navigateToRoute } = useCurtainTransition();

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
            end: 'top 88px',
            scrub: true,
          };

          gsap.to(inner, {
            scale: 0.94,
            ease: 'none',
            scrollTrigger: triggerVars,
          });

          gsap.to(dim, {
            opacity: 0.45,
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
      {projects.map((project, index) => {
        const indexLabel = String(index + 1).padStart(2, '0');
        const visibleTags = project.stack.slice(0, 4);

        return (
          <article key={project.id} data-project-id={project.id} className="wkc">
            <Link
              to={`/projects/${project.id}`}
              aria-label={`View project: ${project.title}`}
              className="wkc-in group"
              onClick={(event) => {
                if (
                  event.button === 0 &&
                  !event.metaKey &&
                  !event.ctrlKey &&
                  !event.shiftKey &&
                  !event.altKey
                ) {
                  event.preventDefault();
                  navigateToRoute(`/projects/${project.id}`, project.title);
                }
              }}
            >
              {/* Left Borderless Editorial Column */}
              <div className="wkc-tx">
                <div className="wkc-top">
                  <span className="wkc-idx tabular-nums">{indexLabel}</span>
                  <span>{project.category}</span>
                </div>

                <div>
                  <h3 className="wkc-title">{project.title}</h3>
                  <p className="wkc-sec">{project.subtitle}</p>
                  <p className="wkc-desc">{project.summary}</p>
                  <ul className="wkc-tags" aria-label={`${project.title} technology stack`}>
                    {visibleTags.map((tech) => (
                      <li key={tech}>{tech}</li>
                    ))}
                  </ul>
                </div>

                <div className="wkc-bot">
                  <div className="wkc-res">
                    <span className="wkc-res-label">{project.metricLabel}</span>
                    <b className="wkc-res-val">{project.metricValue}</b>
                  </div>
                </div>
              </div>

              {/* Right Edge-to-Edge Preview (Frosted Cursor Triggered Here Only) */}
              <div
                className="wkc-img"
                data-project-cursor="view"
                aria-hidden="true"
                style={
                  project.previewLayout === 'mobile-trio'
                    ? undefined
                    : { aspectRatio: `${project.screenshots[0].width} / ${project.screenshots[0].height}` }
                }
              >
                <ProjectPreviewStage project={project} priority={index < 2} />
              </div>

              <span className="wkc-dim" aria-hidden="true" />
            </Link>
          </article>
        );
      })}
    </div>
  );
}

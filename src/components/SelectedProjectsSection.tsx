import { useRef } from 'react';
import { PORTFOLIO } from '../data/portfolio';
import { ArrowDiagonalIcon } from './ArrowDiagonalIcon';
import { ProjectCursorBubble } from './ProjectCursorBubble';
import { ProjectDeck } from './ProjectDeck';

/**
 * Sticky-stacking Selected Projects showcase on Warm Hero-Cream Alabaster (#FAF1EA)
 * with flat borderless surfaces, full-bleed 4:3 hero artwork fills, and restrained typography.
 */
export function SelectedProjectsSection() {
  const sectionRef = useRef<HTMLElement>(null);

  return (
    <section
      ref={sectionRef}
      id="projects"
      data-tone-section="light"
      aria-labelledby="projects-heading"
      className="section-anchor mx-auto max-w-[1440px] px-[var(--hero-padding-x)] pt-10 pb-20 md:pt-14 md:pb-28"
    >
      <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
        <div>
          <h2
            id="projects-heading"
            className="text-[clamp(2.5rem,1rem+4vw,5.5rem)] font-bold leading-[0.92] tracking-[-0.04em] text-[var(--f-fg)]"
          >
            Selected Projects
            <sup className="ml-2 align-top text-[0.26em] font-medium tracking-normal text-[var(--f-fg3)] tabular-nums">
              ({String(PORTFOLIO.featuredProjects.length).padStart(2, '0')})
            </sup>
          </h2>
        </div>

        <div className="flex flex-col items-start gap-2.5 lg:max-w-[44ch] lg:items-end lg:text-right">
          <p className="text-[clamp(1.0625rem,0.5vw+0.92rem,1.3125rem)] font-medium leading-[1.36] tracking-[-0.015em] text-[var(--f-fg2)]">
            Production systems spanning autonomous AI, clinical ML, Android forensics, desktop security, embedded IoT, multi-link networking, and UI/UX engineering.
          </p>
          <a
            href={PORTFOLIO.contact.github}
            target="_blank"
            rel="noreferrer"
            className="group/gh inline-flex min-h-[44px] items-center gap-2 text-[0.9375rem] font-semibold text-[var(--f-fg)] underline decoration-[var(--f-rule)] underline-offset-4 transition-colors duration-200 hover:text-[var(--prim-hero-crimson)] hover:decoration-[var(--prim-hero-crimson)]"
          >
            <span>Explore builds on GitHub</span>
            <ArrowDiagonalIcon
              size={12}
              className="transition-transform duration-200 group-hover/gh:translate-x-0.5 group-hover/gh:-translate-y-0.5"
            />
          </a>
        </div>
      </div>

      <ProjectDeck projects={PORTFOLIO.featuredProjects} />

      <ProjectCursorBubble containerRef={sectionRef} />
    </section>
  );
}

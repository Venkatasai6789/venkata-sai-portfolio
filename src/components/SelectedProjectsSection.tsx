import { useRef } from 'react';
import { PORTFOLIO } from '../data/portfolio';
import { ProjectCursorBubble } from './ProjectCursorBubble';
import { ProjectDeck } from './ProjectDeck';

/**
 * Sticky-stacking Selected Projects showcase modeled on ashishtewari.in's
 * scroll-scrubbed scale/dim choreography while preserving Venkata Sai's
 * Obsidian palette, architectural micro-radii, hero square-arrow CTA, and
 * frosted glassmorphism hover cursor.
 */
export function SelectedProjectsSection() {
  const sectionRef = useRef<HTMLElement>(null);

  return (
    <section
      ref={sectionRef}
      id="projects"
      aria-labelledby="projects-heading"
      className="section-anchor mx-auto max-w-[1440px] px-[var(--hero-padding-x)] pt-4 pb-8 md:pt-5 md:pb-12"
    >
      {/* Editorial Section Header (Ashish Tewari scale + Hero/About typography & cream/vermilion tint) */}
      <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
        <div>
          <h2
            id="projects-heading"
            className="text-[clamp(2.5rem,1rem+4vw,5.5rem)] font-bold leading-[0.92] tracking-[-0.04em] text-white"
          >
            Selected Projects
          </h2>
        </div>

        <div className="flex flex-col items-start gap-2.5 lg:max-w-[46ch] lg:items-end lg:text-right">
          <p className="text-[clamp(1.125rem,0.55vw+0.95rem,1.4375rem)] font-medium leading-[1.34] tracking-[-0.015em] text-[var(--project-ink-body)]">
            Production systems spanning autonomous AI, clinical ML, Android forensics, desktop security, embedded IoT, multi-link networking, and UI/UX frontend design with GSAP animation.
          </p>
          <a
            href={PORTFOLIO.contact.github}
            target="_blank"
            rel="noreferrer"
            className="inline-flex min-h-[44px] items-center gap-2 text-[0.9375rem] font-semibold text-white underline decoration-white/40 underline-offset-4 transition-colors duration-200 hover:text-[var(--prim-hero-cream)] hover:decoration-white"
          >
            Explore builds on GitHub
          </a>
        </div>
      </div>

      <ProjectDeck projects={PORTFOLIO.featuredProjects} />

      <ProjectCursorBubble containerRef={sectionRef} />
    </section>
  );
}

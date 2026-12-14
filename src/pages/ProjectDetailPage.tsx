import { Fragment, useLayoutEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Link, useParams } from 'react-router-dom';
import {
  AnimatedProseGroup,
  CaseStudyStageFigure,
  ScrubbedOverviewStatement,
} from '../components/CaseStudyMedia';
import { KineticNavLink } from '../components/KineticNavLink';
import { LetsTalkActionButton } from '../components/LetsTalkCard';
import { PortfolioFooter } from '../components/PortfolioFooter';
import { ProjectCursorBubble } from '../components/ProjectCursorBubble';
import { ProjectDeck } from '../components/ProjectDeck';
import { PORTFOLIO } from '../data/portfolio';
import { scrollWindowToTopInstant } from '../lib/scroll';

gsap.registerPlugin(ScrollTrigger);

function FolderBadgeIcon() {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 20 20"
      fill="none"
      aria-hidden="true"
      className="shrink-0 text-[var(--prim-ember-400)]"
    >
      <path
        d="M2.5 5.5C2.5 4.67157 3.17157 4 4 4H8.17157C8.70201 4 9.21071 4.21071 9.58579 4.58579L10.5 5.5H16C16.8284 5.5 17.5 6.17157 17.5 7V14.5C17.5 15.3284 16.8284 16 16 16H4C3.17157 16 2.5 15.3284 2.5 14.5V5.5Z"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function ProjectDetailPage() {
  const { id } = useParams<{ id: string }>();
  const pageRef = useRef<HTMLDivElement>(null);
  const exploreRef = useRef<HTMLElement>(null);
  const projects = PORTFOLIO.featuredProjects;
  const currentIndex = projects.findIndex((item) => item.id === id);
  const project = currentIndex >= 0 ? projects[currentIndex] : undefined;

  useLayoutEffect(() => {
    const rootEl = pageRef.current;
    if (!rootEl || !project) return;

    scrollWindowToTopInstant();

    let cancelled = false;

    const ctx = gsap.context(() => {
      const mm = gsap.matchMedia();

      mm.add('(prefers-reduced-motion: no-preference)', () => {
        // 1. Header entrance timeline (masked word reveal + CTA + staggered metadata + hero stage)
        const introTl = gsap.timeline({ defaults: { ease: 'power3.out' } });

        introTl
          .from(
            '[data-cs-hero-eyebrow]',
            {
              yPercent: 110,
              opacity: 0,
              duration: 0.55,
              clearProps: 'transform,opacity',
            },
            0.03
          )
          .from(
            '[data-cs-hero-word]',
            {
              yPercent: 108,
              opacity: 0,
              duration: 0.78,
              stagger: 0.04,
              ease: 'power4.out',
              clearProps: 'transform,opacity',
            },
            0.08
          )
          .from(
            '[data-cs-hero-sub]',
            {
              y: 16,
              opacity: 0,
              duration: 0.62,
              clearProps: 'transform,opacity',
            },
            0.22
          )
          .from(
            '[data-cs-hero-actions]',
            {
              y: 18,
              opacity: 0,
              duration: 0.65,
              clearProps: 'transform,opacity',
            },
            0.2
          )
          .from(
            '[data-cs-meta-cell]',
            {
              y: 16,
              opacity: 0,
              duration: 0.58,
              stagger: 0.065,
              clearProps: 'transform,opacity',
            },
            0.28
          )
          .from(
            '[data-cs-hero-stage]',
            {
              y: 30,
              scale: 0.985,
              opacity: 0,
              duration: 0.85,
              clearProps: 'transform,opacity',
            },
            0.24
          );

        // 2. Explore More Projects header + staggered card GSAP ScrollTrigger reveal (Mapwhizz cadence)
        const exploreSection = exploreRef.current;
        if (exploreSection) {
          const exploreCards = gsap.utils.toArray<HTMLElement>('.wkc', exploreSection);
          const exploreTl = gsap.timeline({
            scrollTrigger: {
              trigger: exploreSection,
              start: 'top 86%',
              once: true,
            },
          });

          exploreTl
            .from(
              '[data-cs-explore-cap]',
              {
                y: 18,
                opacity: 0,
                duration: 0.55,
                ease: 'power3.out',
                clearProps: 'transform,opacity',
              },
              0
            )
            .from(
              '[data-cs-explore-title]',
              {
                yPercent: 108,
                opacity: 0,
                duration: 0.78,
                ease: 'power4.out',
                clearProps: 'transform,opacity',
              },
              0.1
            );

          if (exploreCards.length > 0) {
            exploreTl.from(
              exploreCards,
              {
                y: 28,
                opacity: 0,
                duration: 0.65,
                stagger: 0.08,
                ease: 'power3.out',
                clearProps: 'transform,opacity',
              },
              0.18
            );
          }
        }
      });
    }, pageRef);

    document.fonts?.ready.then(() => {
      if (!cancelled) {
        ScrollTrigger.refresh();
      }
    });

    return () => {
      cancelled = true;
      ctx.revert();
    };
  }, [project]);

  if (!project) {
    return (
      <div className="flex min-h-[100svh] flex-col bg-[var(--surface-page)] text-white">
        <header className="mx-auto flex w-full max-w-[1440px] items-center justify-between px-[var(--hero-padding-x)] py-6">
          <Link
            to="/"
            translate="no"
            className="inline-flex min-h-[44px] items-center text-[1.35rem] font-bold tracking-[-0.03em] text-white no-underline hover:opacity-85 md:text-[1.5rem]"
          >
            {PORTFOLIO.brandMark}
          </Link>
          <KineticNavLink
            label="Back to Projects"
            href="/#projects"
            className="text-[1.0625rem] font-semibold tracking-[-0.015em] md:text-[1.125rem]"
          />
        </header>

        <main
          id="main-content"
          className="mx-auto flex w-full max-w-[1440px] flex-1 flex-col items-start gap-6 px-[var(--hero-padding-x)] py-20"
        >
          <h1 className="text-[clamp(2rem,4vw,3.5rem)] font-black tracking-[-0.04em] text-white">
            Project not found
          </h1>
          <p className="max-w-[52ch] text-[1rem] leading-relaxed text-white/75">
            This project case study could not be matched. Return to Selected Projects to explore the featured builds.
          </p>
          <LetsTalkActionButton
            to="/#projects"
            label="Back to Projects"
            direction="ne"
            size="default"
          />
        </main>

        <PortfolioFooter />
      </div>
    );
  }

  const exploreProjects = [
    projects[(currentIndex + 1) % projects.length],
    projects[(currentIndex + 2) % projects.length],
  ];

  const headlineWords = project.editorialHeadline.split(' ');
  const heroShot = project.screenshots[0];
  const pairShots = project.screenshots.length >= 3 ? project.screenshots.slice(1, 3) : [];
  const tailShots = project.screenshots.slice(3);
  const wideShot = tailShots.length === 1 ? tailShots[0] : undefined;
  const secondGridShots = tailShots.length >= 2 ? tailShots : [];

  const metaItems = [
    { label: 'Scope', value: project.category },
    { label: 'Role', value: project.role },
    { label: 'Verification', value: project.verificationStat },
    { label: 'Year', value: project.year },
  ];

  const primaryProseItems = [
    { heading: 'The Challenge', paragraphs: project.challenge },
    { heading: 'The Approach', paragraphs: project.approach },
    {
      heading: 'Key Deliverables',
      paragraphs: [project.deliverablesSummary],
      bullets: project.deliverables,
      stack: project.stack,
    },
  ];

  const closingProseItems = [
    { heading: 'The Outcome', paragraphs: project.outcome },
    { heading: 'Final Thoughts', paragraphs: project.finalThoughts },
  ];

  return (
    <div
      key={project.id}
      ref={pageRef}
      className="min-h-[100svh] bg-[var(--surface-page)] text-white"
    >
      {/* Subpage Header (matches portfolio navigation polish) */}
      <header className="mx-auto flex max-w-[1440px] items-center justify-between px-[var(--hero-padding-x)] py-5 md:py-6">
        <Link
          to="/"
          translate="no"
          className="inline-flex min-h-[44px] items-center text-[1.35rem] font-bold tracking-[-0.03em] text-white no-underline transition-opacity duration-200 hover:opacity-85 md:text-[1.5rem]"
        >
          {PORTFOLIO.brandMark}
        </Link>

        <KineticNavLink
          label="Back to Projects"
          href="/#projects"
          className="text-[1.0625rem] font-semibold tracking-[-0.015em] md:text-[1.125rem]"
        />
      </header>

      <main id="main-content">
        {/* 1. Enhanced Ulrych-Inspired Case Study Header & Hero Showcase */}
        <section
          aria-labelledby="case-study-title"
          className="mx-auto max-w-[1440px] px-[var(--hero-padding-x)] pt-5 md:pt-9"
        >
          <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between lg:gap-10">
            <div className="min-w-0 flex-1">
              <div className="overflow-hidden">
                <p
                  data-cs-hero-eyebrow
                  className="inline-flex items-center gap-2.5 text-[0.875rem] font-medium uppercase tracking-[0.18em] text-[var(--project-ink-muted)] tabular-nums md:text-[0.9375rem]"
                >
                  <span
                    aria-hidden="true"
                    className="h-1.5 w-1.5 shrink-0 rounded-[1px] bg-[var(--prim-hero-vermilion)]"
                  />
                  <span>{project.title}</span>
                </p>
              </div>

              <h1
                id="case-study-title"
                className="mt-4 max-w-[20ch] text-[clamp(2.25rem,4.9vw,4.5rem)] font-bold leading-[1.03] tracking-[-0.04em] text-white"
              >
                <span className="sr-only">{project.editorialHeadline}</span>
                <span aria-hidden="true">
                  {headlineWords.map((word, idx) => (
                    <Fragment key={`${word}-${idx}`}>
                      <span className="inline-block overflow-hidden align-bottom py-[0.04em] -my-[0.04em]">
                        <span data-cs-hero-word className="inline-block">
                          {word}
                        </span>
                      </span>
                      {idx < headlineWords.length - 1 ? ' ' : null}
                    </Fragment>
                  ))}
                </span>
              </h1>

              <p
                data-cs-hero-sub
                className="mt-4 max-w-[56ch] text-[1.125rem] font-medium leading-[1.48] text-[var(--project-ink-muted)] sm:text-[1.25rem]"
              >
                {project.subtitle}
              </p>
            </div>

            {/* Right Corner Action Cluster — positioned directly above Scope / Role / Verification / Year */}
            <div
              data-cs-hero-actions
              className="flex shrink-0 flex-wrap items-center gap-3 lg:justify-end lg:pb-1"
            >
              <LetsTalkActionButton
                href={project.github}
                target="_blank"
                rel="noreferrer"
                label="Visit GitHub"
                direction="ne"
                size="lg"
              />
              {project.liveDemo && (
                <LetsTalkActionButton
                  href={project.liveDemo}
                  target="_blank"
                  rel="noreferrer"
                  label="Visit Live Site"
                  direction="ne"
                  size="lg"
                />
              )}
              {project.secondaryGithub && (
                <a
                  href={project.secondaryGithub.url}
                  target="_blank"
                  rel="noreferrer"
                  className="press-tactile inline-flex min-h-[48px] items-center rounded-[var(--radius-xs)] border border-white/12 bg-[var(--project-tag-bg)] px-4 text-[0.875rem] font-semibold text-[var(--project-tag-ink)] no-underline transition-colors duration-200 hover:border-white/25 hover:bg-white/14 hover:text-white"
                >
                  {project.secondaryGithub.label}
                </a>
              )}
            </div>
          </div>

          <dl className="cs-meta-grid mt-8 md:mt-10">
            {metaItems.map((item) => (
              <div key={item.label} data-cs-meta-cell className="cs-meta-cell">
                <dt className="text-[0.8125rem] font-medium uppercase tracking-[0.14em] text-[var(--project-ink-muted)] md:text-[0.875rem]">
                  {item.label}
                </dt>
                <dd className="m-0 mt-1.5 text-[1.0625rem] font-medium leading-snug text-white md:mt-2.5 md:text-[1.1875rem]">
                  {item.value}
                </dd>
              </div>
            ))}
          </dl>

          {heroShot && (
            <div data-cs-hero-stage className="mt-8 md:mt-10">
              <CaseStudyStageFigure
                shot={heroShot}
                variant="hero"
                tone="odd"
                eager
                parallaxStrength={1.15}
              />
            </div>
          )}
        </section>

        {/* 2. Oxnod Editorial Narrative (GSAP Scroll-Scrubbed & Subsection Reveals) + Dual-Plane Parallax Grids */}
        <section
          aria-label="Project case study details"
          className="mx-auto max-w-[1440px] px-[var(--hero-padding-x)] pt-16 pb-20 md:pt-24 md:pb-28"
        >
          <div className="flex flex-col gap-14 md:gap-20">
            {/* Lead Bold Overview Statement (GSAP Scroll-Scrubbed Word Reveal) */}
            <ScrubbedOverviewStatement
              text={project.boldOverview}
              className="max-w-[900px] text-[clamp(1.625rem,2.9vw,2.625rem)] font-medium leading-[1.22] tracking-[-0.025em] text-[var(--project-ink-body)]"
            />

            {/* Oxnod Image Grid 1 (2 equal side-by-side stages with staggered parallax depth) */}
            {pairShots.length > 0 && (
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2 md:gap-5">
                {pairShots.map((shot, idx) => (
                  <CaseStudyStageFigure
                    key={shot.src}
                    shot={shot}
                    variant="pair"
                    tone={idx === 0 ? 'even' : 'odd'}
                    delay={idx * 0.09}
                    parallaxStrength={idx === 0 ? 0.95 : 1.25}
                  />
                ))}
              </div>
            )}

            {/* Right-Aligned Narrative Block (The Challenge · The Approach · Key Deliverables) */}
            <AnimatedProseGroup
              items={primaryProseItems}
              stackLabel={`${project.title} technology stack`}
              className="md:ml-auto md:w-1/2"
            />

            {/* Oxnod Image Grid 2 (Full-width stage for 4-image case studies, or 2-col / span+pair for 5-6 images) */}
            {wideShot && (
              <CaseStudyStageFigure
                shot={wideShot}
                variant="wide"
                tone="even"
                parallaxStrength={1.15}
              />
            )}

            {secondGridShots.length > 0 && (
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2 md:gap-5">
                {secondGridShots.map((shot, idx) => {
                  const isLeadingWide = secondGridShots.length >= 3 && idx === 0;
                  return (
                    <div key={shot.src} className={isLeadingWide ? 'md:col-span-2' : undefined}>
                      <CaseStudyStageFigure
                        shot={shot}
                        variant={isLeadingWide ? 'wide' : 'pair'}
                        tone={idx % 2 === 0 ? 'even' : 'odd'}
                        delay={idx * 0.09}
                        parallaxStrength={idx % 2 === 0 ? 1.05 : 1.2}
                      />
                    </div>
                  );
                })}
              </div>
            )}

            {/* Left-Aligned Narrative Block (The Outcome · Final Thoughts) */}
            <AnimatedProseGroup items={closingProseItems} className="md:mr-auto md:w-1/2" />
          </div>
        </section>

        {/* 3. Oxnod "Explore More Projects" Header + Reused SelectedProjects 2-Card Sticky Deck */}
        <section
          ref={exploreRef}
          aria-labelledby="explore-projects-heading"
          className="mx-auto max-w-[1440px] px-[var(--hero-padding-x)] pb-24 md:pb-32"
        >
          <div
            data-cs-explore-cap
            className="flex items-center justify-between border-t border-white/10 pt-8"
          >
            <div className="flex items-center gap-2.5 text-[0.875rem] font-medium uppercase tracking-[0.14em] text-[var(--project-ink-muted)]">
              <FolderBadgeIcon />
              <span>Projects</span>
            </div>
            <a
              href={PORTFOLIO.contact.github}
              target="_blank"
              rel="noreferrer"
              className="text-[0.875rem] font-medium tracking-[0.06em] text-[var(--project-ink-muted)] no-underline transition-colors duration-200 hover:text-white"
            >
              {PORTFOLIO.contact.githubHandle}
            </a>
          </div>

          <div className="mt-10 overflow-hidden md:mt-14">
            <h2
              id="explore-projects-heading"
              data-cs-explore-title
              className="text-center text-[clamp(2rem,4.4vw,3.75rem)] font-bold leading-[1.02] tracking-[-0.035em] text-white"
            >
              Explore more projects
            </h2>
          </div>

          <ProjectDeck projects={exploreProjects} className="mt-10 md:mt-14" />

          <ProjectCursorBubble containerRef={exploreRef} />
        </section>
      </main>

      <PortfolioFooter />
    </div>
  );
}

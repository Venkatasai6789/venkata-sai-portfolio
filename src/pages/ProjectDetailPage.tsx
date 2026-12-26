import { type CSSProperties, Fragment, type RefObject, useEffect, useLayoutEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Link, useParams } from 'react-router-dom';
import {
  AnimatedProseGroup,
  CaseStudyMobileTrioHero,
  CaseStudyStageFigure,
  ScrubbedOverviewStatement,
} from '../components/CaseStudyMedia';
import { CurtainFooterShell } from '../components/CurtainFooterShell';
import { useCurtainTransition } from '../components/CurtainTransitionProvider';
import { KineticNavLink } from '../components/KineticNavLink';
import { LetsTalkActionButton } from '../components/LetsTalkCard';
import { ProjectCursorBubble } from '../components/ProjectCursorBubble';
import { ProjectDeck } from '../components/ProjectDeck';
import { SteppedScrollWipe } from '../components/SteppedScrollWipe';
import { ThemeBackdrop } from '../components/ThemeBackdrop';
import { PORTFOLIO, type ProjectSummary } from '../data/portfolio';
import { scrollWindowToTopInstant } from '../lib/scroll';
import { useTopbarScroll } from '../lib/use-topbar-scroll';

gsap.registerPlugin(ScrollTrigger);

function CaseStudySubpageHeader({
  resetKey,
  projectId,
  lightStageRef,
}: {
  resetKey?: string;
  projectId?: string;
  lightStageRef?: RefObject<HTMLDivElement | null>;
}) {
  const headerRef = useRef<HTMLElement>(null);
  const wasTransitioningRef = useRef(false);
  const [overLight, setOverLight] = useState(false);
  const { isTransitioning, navigateToProjectCard, navigateToRoute } =
    useCurtainTransition();

  useEffect(() => {
    const lightEl = lightStageRef?.current;
    if (!lightEl) {
      setOverLight(false);
      return;
    }

    const desktopMq = window.matchMedia('(min-width: 992px)');
    let trigger: ScrollTrigger | null = null;

    const sync = () => {
      if (!desktopMq.matches) return;
      const next = lightEl.getBoundingClientRect().top <= 52;
      setOverLight((prev) => (prev === next ? prev : next));
    };

    const mount = () => {
      trigger?.kill();
      trigger = null;
      if (!desktopMq.matches) {
        setOverLight(false);
        return;
      }
      sync();
      trigger = ScrollTrigger.create({
        start: 0,
        end: 'max',
        onUpdate: sync,
        onRefresh: sync,
      });
    };

    mount();
    desktopMq.addEventListener('change', mount);
    window.addEventListener('resize', sync, { passive: true });

    return () => {
      desktopMq.removeEventListener('change', mount);
      trigger?.kill();
      window.removeEventListener('resize', sync);
    };
  }, [lightStageRef, resetKey]);

  useTopbarScroll(headerRef, {
    enabled: true,
    forceVisible: isTransitioning,
    resetKey,
  });

  useLayoutEffect(() => {
    const headerEl = headerRef.current;
    if (!headerEl) return;

    if (isTransitioning) {
      wasTransitioningRef.current = true;
      gsap.killTweensOf(headerEl);
      gsap.set(headerEl, { autoAlpha: 0 });
      return;
    }

    if (!wasTransitioningRef.current) return;
    wasTransitioningRef.current = false;

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    gsap.killTweensOf(headerEl);
    gsap.fromTo(
      headerEl,
      { autoAlpha: 0, y: reduced ? 0 : -8 },
      {
        autoAlpha: 1,
        y: 0,
        duration: reduced ? 0.16 : 0.3,
        ease: 'power2.out',
        clearProps: 'opacity,visibility,transform',
      },
    );
  }, [isTransitioning]);

  return (
    <header
      ref={headerRef}
      inert={isTransitioning || undefined}
      className={`topbar !py-5 md:!py-6 ${overLight ? 'cs-topbar--light' : 'cs-topbar--dark'}`}
    >
      <div className="topbar-inner mx-auto flex w-full max-w-[1440px] items-center justify-between px-[var(--hero-padding-x)]">
        <Link
          to="/"
          translate="no"
          className="topbar-brand inline-flex min-h-[44px] items-center text-[1.35rem] font-bold tracking-[-0.03em] text-[var(--f-fg)] no-underline transition-opacity duration-200 hover:opacity-85 md:text-[1.5rem]"
          onClick={(event) => {
            if (
              event.button === 0 &&
              !event.metaKey &&
              !event.ctrlKey &&
              !event.shiftKey &&
              !event.altKey
            ) {
              event.preventDefault();
              navigateToRoute('/', 'Home');
            }
          }}
        >
          {PORTFOLIO.brandMark}
        </Link>

        <KineticNavLink
          label="Back to Projects"
          href="/#projects"
          className="text-[1.0625rem] font-semibold tracking-[-0.015em] text-[var(--f-fg)] md:text-[1.125rem]"
          onClick={(event) => {
            if (
              event.button === 0 &&
              !event.metaKey &&
              !event.ctrlKey &&
              !event.shiftKey &&
              !event.altKey
            ) {
              event.preventDefault();
              navigateToProjectCard(projectId);
            }
          }}
        />
      </div>
    </header>
  );
}

export function ProjectDetailPage() {
  const { id } = useParams<{ id: string }>();
  const pageRef = useRef<HTMLDivElement>(null);
  const darkStageRef = useRef<HTMLElement>(null);
  const darkInnerRef = useRef<HTMLDivElement>(null);
  const darkDimRef = useRef<HTMLDivElement>(null);
  const lightStageRef = useRef<HTMLDivElement>(null);
  const exploreRef = useRef<HTMLElement>(null);
  const projects: readonly ProjectSummary[] = PORTFOLIO.featuredProjects;
  const currentIndex = projects.findIndex((item) => item.id === id);
  const project = currentIndex >= 0 ? projects[currentIndex] : undefined;

  // Keep Band 1 anchored once its bottom edge reaches the viewport bottom on desktop (>= 992px)
  useEffect(() => {
    const darkEl = darkStageRef.current;
    if (!darkEl || !project) return;

    const desktopMq = window.matchMedia('(min-width: 992px)');
    let ro: ResizeObserver | null = null;

    const updateStickyTop = () => {
      if (!desktopMq.matches) {
        darkEl.style.removeProperty('--cs-sticky-top');
        return;
      }
      const stickyTop = Math.min(0, Math.round(window.innerHeight - darkEl.offsetHeight));
      darkEl.style.setProperty('--cs-sticky-top', `${stickyTop}px`);
    };

    const mount = () => {
      ro?.disconnect();
      ro = null;
      updateStickyTop();
      if (desktopMq.matches && typeof ResizeObserver !== 'undefined') {
        ro = new ResizeObserver(updateStickyTop);
        ro.observe(darkEl);
      }
    };

    mount();
    desktopMq.addEventListener('change', mount);
    window.addEventListener('resize', updateStickyTop, { passive: true });

    return () => {
      desktopMq.removeEventListener('change', mount);
      ro?.disconnect();
      window.removeEventListener('resize', updateStickyTop);
      darkEl.style.removeProperty('--cs-sticky-top');
    };
  }, [project]);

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
            '[data-cs-hero-word]',
            {
              yPercent: 108,
              opacity: 0,
              duration: 0.78,
              stagger: 0.04,
              ease: 'power4.out',
              clearProps: 'transform,opacity',
            },
            0.05
          )
          .from(
            '[data-cs-hero-sub]',
            {
              y: 16,
              opacity: 0,
              duration: 0.62,
              clearProps: 'transform,opacity',
            },
            0.18
          )
          .from(
            '[data-cs-hero-actions]',
            {
              y: 18,
              opacity: 0,
              duration: 0.65,
              clearProps: 'transform,opacity',
            },
            0.16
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
            0.24
          )
          .from(
            '[data-cs-hero-stage]',
            {
              y: 24,
              opacity: 0,
              duration: 0.72,
              clearProps: 'transform,opacity',
            },
            0.2
          );

        // 3. Explore More Projects header ScrollTrigger reveal
        const exploreSection = exploreRef.current;
        if (exploreSection) {
          gsap.from('[data-cs-explore-title]', {
            yPercent: 108,
            opacity: 0,
            duration: 0.78,
            ease: 'power4.out',
            clearProps: 'transform,opacity',
            scrollTrigger: {
              trigger: exploreSection,
              start: 'top 86%',
              once: true,
            },
          });
        }
      });

      // 2. Band 1 stays anchored and recedes softly as Light Band 2 sweeps over it
      mm.add('(min-width: 992px) and (prefers-reduced-motion: no-preference)', () => {
        const lightEl = lightStageRef.current;
        const innerEl = darkInnerRef.current;
        const dimEl = darkDimRef.current;
        if (!lightEl) return;

        const revealTrigger: ScrollTrigger.Vars = {
          trigger: lightEl,
          start: 'top bottom',
          end: 'top top',
          scrub: 0.75,
        };

        if (innerEl) {
          gsap.to(innerEl, {
            scale: 0.96,
            y: -24,
            ease: 'none',
            scrollTrigger: revealTrigger,
          });
        }

        if (dimEl) {
          gsap.to(dimEl, {
            opacity: 0.5,
            ease: 'none',
            scrollTrigger: revealTrigger,
          });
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
      <div className="flex min-h-[100svh] flex-col text-[var(--f-fg)]">
        <ThemeBackdrop watchKey="project-not-found" />
        <CaseStudySubpageHeader resetKey={id ?? 'not-found'} />

        <CurtainFooterShell>
          <main
            id="main-content"
            data-tone-section="dark"
            className="mx-auto flex min-h-[70svh] w-full max-w-[1440px] flex-1 flex-col items-start gap-6 px-[var(--hero-padding-x)] pt-[164px] pb-20 md:pt-[172px]"
          >
            <h1 className="text-[clamp(2rem,4vw,3.5rem)] font-black tracking-[-0.04em] text-[var(--f-fg)]">
              Project not found
            </h1>
            <p className="max-w-[52ch] text-[1rem] leading-relaxed text-[var(--f-fg2)]">
              This project case study could not be matched. Return to Selected Projects to explore the featured builds.
            </p>
            <LetsTalkActionButton
              to="/#projects"
              label="Back to Projects"
              direction="ne"
              size="default"
            />
          </main>
        </CurtainFooterShell>
      </div>
    );
  }

  const exploreProjects = Array.from(
    { length: projects.length - 1 },
    (_, offset) => projects[(currentIndex + 1 + offset) % projects.length]
  );

  const headlineWords = project.editorialHeadline.split(' ');
  const isMobileTrio = project.previewLayout === 'mobile-trio';
  const heroShot = project.screenshots[0];
  const pairShots = isMobileTrio
    ? project.screenshots
    : project.screenshots.length >= 3
      ? project.screenshots.slice(1, 3)
      : [];
  const tailShots = isMobileTrio ? [] : project.screenshots.slice(3);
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
      className="min-h-[100svh] text-[var(--f-fg)]"
    >
      <ThemeBackdrop watchKey={project.id} />
      <CaseStudySubpageHeader
        resetKey={project.id}
        projectId={project.id}
        lightStageRef={lightStageRef}
      />

      <CurtainFooterShell>
        <main id="main-content">
          {/* 1. Band 1 (Pure Obsidian #0A0808): Anchored Hero Showcase Revealed Over By Band 2 */}
          <section
            ref={darkStageRef}
            data-tone-section="dark"
            aria-labelledby="case-study-title"
            className="cs-dark-stage is-sticky-reveal pt-[84px] pb-16 md:pt-[92px] md:pb-24"
          >
          <div ref={darkInnerRef} className="cs-dark-stage-inner">
          <div className="mx-auto max-w-[1440px] px-[var(--hero-padding-x)] pt-5 md:pt-9">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between lg:gap-10">
            <div className="min-w-0 flex-1">
              <h1
                id="case-study-title"
                className="max-w-[20ch] text-[clamp(2.25rem,4.9vw,4.5rem)] font-bold leading-[1.03] tracking-[-0.04em] text-[var(--f-fg)]"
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
                className="mt-4 max-w-[56ch] text-[1.125rem] font-medium leading-[1.48] text-[var(--f-fg2)] sm:text-[1.25rem]"
              >
                {project.subtitle}
              </p>
            </div>

            {/* Right Corner Action Cluster */}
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
                <LetsTalkActionButton
                  href={project.secondaryGithub.url}
                  target="_blank"
                  rel="noreferrer"
                  label={project.secondaryGithub.label}
                  direction="ne"
                  size="lg"
                />
              )}
            </div>
          </div>

          <dl className="cs-meta-grid mt-8 md:mt-10">
            {metaItems.map((item) => (
              <div key={item.label} data-cs-meta-cell className="cs-meta-cell">
                <dt className="text-[0.8125rem] font-medium uppercase tracking-[0.14em] text-[var(--f-fg3)] md:text-[0.875rem]">
                  {item.label}
                </dt>
                <dd className="m-0 mt-1.5 text-[1.0625rem] font-medium leading-snug text-[var(--f-fg)] md:mt-2.5 md:text-[1.1875rem]">
                  {item.value}
                </dd>
              </div>
            ))}
          </dl>

          {isMobileTrio && project.screenshots.length >= 3 ? (
            <div data-cs-hero-stage className="mt-8 md:mt-10">
              <CaseStudyMobileTrioHero shots={project.screenshots} eager />
            </div>
          ) : (
            heroShot && (
              <div data-cs-hero-stage className="mt-8 md:mt-10">
                <CaseStudyStageFigure
                  shot={heroShot}
                  variant="hero"
                  eager
                  parallaxStrength={1.05}
                />
              </div>
            )
          )}
          </div>
          </div>

          <div ref={darkDimRef} className="cs-dark-stage-dim" aria-hidden="true" />
        </section>

        {/* 2. Band 2 + Band 3 (Pure Alabaster #FAF1EA): Sweeps Up Over Anchored Band 1 With 5-Column Leading Edge */}
        <div ref={lightStageRef} className="cs-light-stage">
          <SteppedScrollWipe
            className="hero-bg cs-leading-wipe"
            heights={['8rem', '13rem', '20rem']}
            fillColor="var(--prim-hero-alabaster)"
          />
        <section
          data-tone-section="light"
          aria-label="Project case study details"
          className="mx-auto max-w-[1440px] px-[var(--hero-padding-x)] pt-16 pb-20 text-[var(--f-fg)] md:pt-24 md:pb-28"
        >
          <div className="flex flex-col gap-14 md:gap-20">
            {/* Lead Bold Overview Statement (GSAP Scroll-Scrubbed Word Reveal) */}
            <ScrubbedOverviewStatement
              text={project.boldOverview}
              className="max-w-[900px] text-[clamp(1.625rem,2.9vw,2.625rem)] font-medium leading-[1.22] tracking-[-0.025em] text-[var(--f-fg)]"
            />

            {/* Case Study Image Grid 1 (Flush 3-col Portrait Trio or 2 equal landscape stages) */}
            {pairShots.length > 0 && (
              <div
                className={`grid grid-cols-1 items-start gap-4 md:gap-5 ${
                  isMobileTrio ? 'sm:grid-cols-3' : 'md:grid-cols-2'
                }`}
              >
                {pairShots.map((shot, idx) => (
                  <CaseStudyStageFigure
                    key={shot.src}
                    shot={shot}
                    variant="pair"
                    tone={idx === 0 ? 'even' : 'odd'}
                    delay={idx * 0.08}
                    parallaxStrength={idx === 0 ? 0.9 : 1.1}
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
              <div className="grid grid-cols-1 items-start gap-4 md:grid-cols-2 md:gap-5">
                {secondGridShots.map((shot, idx) => {
                  const isLeadingWide = secondGridShots.length >= 3 && idx === 0;
                  return (
                    <div key={shot.src} className={isLeadingWide ? 'md:col-span-2' : undefined}>
                      <CaseStudyStageFigure
                        shot={shot}
                        variant={isLeadingWide ? 'wide' : 'pair'}
                        tone={idx % 2 === 0 ? 'even' : 'odd'}
                        delay={idx * 0.08}
                        parallaxStrength={idx % 2 === 0 ? 0.95 : 1.1}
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

        {/* 3. Band 3 (Light #FAF1EA): Explore More Projects Deck Reusing Sticky Stack Animation */}
        <section
          ref={exploreRef}
          data-tone-section="light"
          data-cs-explore
          style={{ '--project-card-sticky-top': 'clamp(1.75rem, 4.5vh, 3rem)' } as CSSProperties}
          aria-labelledby="explore-projects-heading"
          className="mx-auto max-w-[1440px] border-t border-[var(--f-rule)] px-[var(--hero-padding-x)] pt-14 pb-24 text-[var(--f-fg)] md:pt-18 md:pb-32"
        >
          <div className="overflow-hidden">
            <h2
              id="explore-projects-heading"
              data-cs-explore-title
              className="text-center text-[clamp(2rem,4.4vw,3.75rem)] font-bold leading-[1.02] tracking-[-0.035em] text-[var(--f-fg)]"
            >
              Explore more projects
            </h2>
          </div>

          <ProjectDeck projects={exploreProjects} className="mt-10 md:mt-14" />

          <ProjectCursorBubble containerRef={exploreRef} />
        </section>
        </div>
        </main>
      </CurtainFooterShell>
    </div>
  );
}

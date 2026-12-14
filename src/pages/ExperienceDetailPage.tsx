import { Fragment, useLayoutEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Link, useParams } from 'react-router-dom';
import { KineticNavLink } from '../components/KineticNavLink';
import { LetsTalkActionButton } from '../components/LetsTalkCard';
import { PortfolioFooter } from '../components/PortfolioFooter';
import { PORTFOLIO } from '../data/portfolio';
import { scrollWindowToTopInstant } from '../lib/scroll';

gsap.registerPlugin(ScrollTrigger);

/**
 * Dedicated single-experience detail page modeled on ashishtewari.in/services/#websites.
 * Scopes 100% of the page (hero, 4-phase chronological timeline TOC, sticky left
 * phase media + vertical rail, right-hand phase blocks, and bottom 4-column
 * Leadership, Stack & Outcomes section) strictly to the selected experience/achievement.
 */
export function ExperienceDetailPage() {
  const { id } = useParams<{ id: string }>();
  const pageRef = useRef<HTMLDivElement>(null);
  const blockRefs = useRef<(HTMLElement | null)[]>([]);
  const leadershipRef = useRef<HTMLElement>(null);

  const items = PORTFOLIO.experienceAchievements;
  const resolvedIndex = id ? items.findIndex((item) => item.id === id) : 0;
  const item = resolvedIndex >= 0 ? items[resolvedIndex] : undefined;
  const nextItem =
    resolvedIndex >= 0 ? items[(resolvedIndex + 1) % items.length] : undefined;

  const [activePhase, setActivePhase] = useState(0);
  const [prevPhase, setPrevPhase] = useState<number | null>(null);
  const activePhaseRef = useRef(0);

  const switchPhaseMedia = (nextIdx: number) => {
    if (nextIdx === activePhaseRef.current) return;
    setPrevPhase(activePhaseRef.current);
    activePhaseRef.current = nextIdx;
    setActivePhase(nextIdx);
  };

  // Reset phase state and scroll to top synchronously when switching between experiences
  useLayoutEffect(() => {
    activePhaseRef.current = 0;
    setActivePhase(0);
    setPrevPhase(null);
    scrollWindowToTopInstant();
  }, [id]);

  // GSAP intro choreography + ScrollTrigger sync across this milestone's phases
  useLayoutEffect(() => {
    const rootEl = pageRef.current;
    if (!rootEl || !item) return;

    let cancelled = false;

    const ctx = gsap.context(() => {
      const mm = gsap.matchMedia();

      mm.add('(prefers-reduced-motion: no-preference)', () => {
        const introTl = gsap.timeline({ defaults: { ease: 'power3.out' } });
        introTl
          .from(
            '[data-expd-eyebrow]',
            {
              yPercent: 110,
              opacity: 0,
              duration: 0.55,
              clearProps: 'transform,opacity',
            },
            0.03
          )
          .from(
            '[data-expd-word]',
            {
              yPercent: 108,
              opacity: 0,
              duration: 0.8,
              stagger: 0.045,
              ease: 'power4.out',
              clearProps: 'transform,opacity',
            },
            0.07
          )
          .from(
            '[data-expd-lead]',
            {
              y: 20,
              opacity: 0,
              duration: 0.65,
              clearProps: 'transform,opacity',
            },
            0.22
          )
          .from(
            '[data-expd-toc]',
            {
              y: 18,
              opacity: 0,
              duration: 0.6,
              stagger: 0.05,
              clearProps: 'transform,opacity',
            },
            0.28
          );

        if (leadershipRef.current) {
          gsap.from('[data-expd-pillar]', {
            y: 28,
            opacity: 0,
            duration: 0.7,
            stagger: 0.08,
            ease: 'power3.out',
            clearProps: 'transform,opacity',
            scrollTrigger: {
              trigger: leadershipRef.current,
              start: 'top 84%',
              once: true,
            },
          });
        }
      });

      // ScrollTrigger sync across this item's 4 timeline phases
      item.timelinePhases.forEach((_, idx) => {
        const blockEl = blockRefs.current[idx];
        if (!blockEl) return;
        ScrollTrigger.create({
          trigger: blockEl,
          start: 'top 55%',
          end: 'bottom 55%',
          onToggle: (self) => {
            if (self.isActive) {
              switchPhaseMedia(idx);
            }
          },
        });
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
  }, [item]);

  if (!item) {
    return (
      <div className="flex min-h-[100svh] flex-col bg-[var(--surface-page)] text-white">
        <header className="mx-auto flex w-full max-w-[1440px] items-center justify-between px-[var(--hero-padding-x)] py-5 md:py-6">
          <Link
            to="/"
            translate="no"
            className="inline-flex min-h-[44px] items-center text-[1.35rem] font-bold tracking-[-0.03em] text-white no-underline hover:opacity-85 md:text-[1.5rem]"
          >
            {PORTFOLIO.brandMark}
          </Link>
          <KineticNavLink
            label="Back"
            href="/#experience"
            className="text-[1.0625rem] font-semibold tracking-[-0.015em] md:text-[1.125rem]"
          />
        </header>

        <main
          id="main-content"
          className="mx-auto flex w-full max-w-[1440px] flex-1 flex-col items-start gap-6 px-[var(--hero-padding-x)] py-20"
        >
          <h1 className="text-[clamp(2rem,4vw,3.5rem)] font-black tracking-[-0.04em] text-white">
            Experience not found
          </h1>
          <p className="max-w-[52ch] text-[1rem] leading-relaxed text-[var(--about-eyebrow-ink)]">
            Return to Experience &amp; Achievements to open one of the six documented milestones.
          </p>
          <LetsTalkActionButton
            to="/#experience"
            label="Back to Experience"
            direction="ne"
            size="default"
          />
        </main>

        <PortfolioFooter />
      </div>
    );
  }

  const phases = item.timelinePhases;
  const activeStep = phases[activePhase] ?? phases[0];
  const headlineWords = item.heroHeadline.split(' ');

  return (
    <div key={item.id} ref={pageRef} className="min-h-[100svh] bg-[var(--surface-page)] text-white">
      {/* Subpage Header matching ProjectDetailPage alignment */}
      <header className="mx-auto flex max-w-[1440px] items-center justify-between px-[var(--hero-padding-x)] py-5 md:py-6">
        <Link
          to="/"
          translate="no"
          className="inline-flex min-h-[44px] items-center text-[1.35rem] font-bold tracking-[-0.03em] text-white no-underline transition-opacity duration-200 hover:opacity-85 md:text-[1.5rem]"
        >
          {PORTFOLIO.brandMark}
        </Link>

        <KineticNavLink
          label="Back"
          href="/#experience"
          className="text-[1.0625rem] font-semibold tracking-[-0.015em] md:text-[1.125rem]"
        />
      </header>

      <main id="main-content">
        {/* 1. Single-Experience Hero + 4-Column Chronological Timeline TOC */}
        <section
          aria-labelledby="experience-detail-heading"
          className="mx-auto max-w-[1440px] px-[var(--hero-padding-x)] pt-6 pb-12 md:pt-10 md:pb-16"
        >
          <div className="overflow-hidden">
            <p
              data-expd-eyebrow
              className="inline-flex items-center gap-2.5 text-[0.75rem] font-medium uppercase tracking-[0.18em] text-[var(--about-eyebrow-ink)] tabular-nums"
            >
              <span
                aria-hidden="true"
                className="h-1.5 w-1.5 shrink-0 rounded-[1px] bg-[var(--exp-accent-red)]"
              />
              <span>
                {item.indexLabel} · {item.organization} · {item.period}
              </span>
            </p>
          </div>

          <div className="mt-4 grid items-end gap-8 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)] lg:gap-14">
            <h1
              id="experience-detail-heading"
              className="text-[clamp(2.5rem,1rem+4.8vw,5.5rem)] font-bold leading-[0.94] tracking-[-0.045em] text-white"
            >
              <span className="sr-only">{item.heroHeadline}</span>
              <span aria-hidden="true">
                {headlineWords.map((word, idx) => (
                  <Fragment key={`${word}-${idx}`}>
                    <span className="inline-block overflow-hidden align-bottom py-[0.04em] -my-[0.04em]">
                      <span data-expd-word className="inline-block">
                        {word}
                      </span>
                    </span>
                    {idx < headlineWords.length - 1 ? ' ' : null}
                  </Fragment>
                ))}
              </span>
            </h1>

            <div data-expd-lead className="flex flex-col items-start gap-5 pb-1">
              <p className="max-w-[46ch] text-[clamp(1.0625rem,0.45vw+0.92rem,1.25rem)] font-medium leading-[1.45] text-[var(--about-eyebrow-ink)]">
                {item.heroLead}
              </p>

              <div className="flex flex-wrap items-center gap-3">
                {item.links?.map((link) => (
                  <LetsTalkActionButton
                    key={link.url}
                    href={link.url}
                    target="_blank"
                    rel="noreferrer"
                    label={link.label}
                    direction="ne"
                    size="default"
                  />
                ))}
                <LetsTalkActionButton
                  to="/contact"
                  label="Get in Touch"
                  direction="ne"
                  size="default"
                />
              </div>
            </div>
          </div>

          {/* Static 4-Column Chronological Timeline Grid (no hover effects, no red header bar) */}
          <ol
            aria-label={`${item.title} chronological timeline`}
            className="sv-toc mt-12 md:mt-14"
          >
            {phases.map((phase) => (
              <li key={phase.id} data-expd-toc className="sv-toc-item">
                <span className="text-[0.75rem] font-semibold text-[var(--about-eyebrow-ink)] tabular-nums">
                  {phase.stepLabel} · {phase.timeframe}
                </span>
                <span className="sv-toc-title">{phase.tocTitle}</span>
                <span className="text-[0.8125rem] font-medium text-white/55">
                  {phase.roleSnapshot}
                </span>
              </li>
            ))}
          </ol>
        </section>

        {/* 2. Sticky Split Showcase strictly for THIS experience's 4 phases */}
        <section
          aria-label={`${item.title} chronological breakdown`}
          className="mx-auto max-w-[1440px] px-[var(--hero-padding-x)] pb-20 md:pb-28"
        >
          <div className="sv-grid">
            {/* Sticky Left Media Stage + Passive 4-Segment Rail + Phase Tag (no hover effects) */}
            <div className="sv-media" aria-hidden="true">
              {phases.map((phase, idx) => {
                const cls =
                  activePhase === idx ? 'on' : prevPhase === idx ? 'was' : undefined;
                return (
                  <img
                    key={phase.id}
                    src={phase.media.src}
                    alt=""
                    width={phase.media.width}
                    height={phase.media.height}
                    loading="eager"
                    decoding="async"
                    draggable={false}
                    className={cls}
                  />
                );
              })}

              <div className="sv-rail">
                {phases.map((phase, idx) => (
                  <span key={phase.id} className={idx <= activePhase ? 'on' : undefined}>
                    <i />
                  </span>
                ))}
              </div>

              <span className="sv-tag">
                {activeStep.stepLabel} / {String(phases.length).padStart(2, '0')} ·{' '}
                {activeStep.timeframe}
              </span>
            </div>

            {/* Right Chronological Phase Blocks */}
            <div className="sv-blocks">
              {phases.map((phase, idx) => (
                <article
                  key={phase.id}
                  id={phase.id}
                  ref={(el) => {
                    blockRefs.current[idx] = el;
                  }}
                  className="sv-b"
                >
                  <div className="sv-im">
                    <img
                      src={phase.media.src}
                      alt={phase.media.alt}
                      width={phase.media.width}
                      height={phase.media.height}
                      loading="lazy"
                      decoding="async"
                    />
                  </div>

                  <span className="text-[0.8125rem] font-semibold text-[var(--about-eyebrow-ink)] tabular-nums">
                    {phase.stepLabel} / {String(phases.length).padStart(2, '0')} · {phase.timeframe}
                  </span>

                  <h2 className="sv-n">{phase.heading}</h2>

                  <p className="sv-p">{phase.summary}</p>

                  <dl className="sv-facts">
                    <div>
                      <dt>Timeframe</dt>
                      <dd>{phase.timeframe}</dd>
                    </div>
                    <div>
                      <dt>Role</dt>
                      <dd>{phase.roleSnapshot}</dd>
                    </div>
                    <div>
                      <dt>Focus</dt>
                      <dd>{phase.focusArea}</dd>
                    </div>
                  </dl>

                  <ul className="sv-inc">
                    {phase.highlights.map((point) => (
                      <li key={point}>{point}</li>
                    ))}
                  </ul>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* 3. Bottom Section: Leadership, Stack & Outcomes tailored strictly to THIS experience */}
        <section
          ref={leadershipRef}
          aria-labelledby="experience-leadership-heading"
          className="mx-auto max-w-[1440px] border-t border-white/10 px-[var(--hero-padding-x)] py-20 md:py-24"
        >
          <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <h2
              id="experience-leadership-heading"
              className="text-[clamp(1.875rem,2.8vw,3rem)] font-bold leading-[1.02] tracking-[-0.035em] text-white"
            >
              Leadership, Stack &amp; Outcomes
            </h2>
            <p className="max-w-[38ch] text-[0.95rem] leading-relaxed text-[var(--about-eyebrow-ink)]">
              Verified scope and deliverables across {item.title} ({item.period}).
            </p>
          </div>

          <ol className="mt-10 grid gap-6 border-t border-white/10 pt-8 sm:grid-cols-2 lg:grid-cols-4">
            {item.leadershipPillars.map((pillar) => (
              <li
                key={pillar.label}
                data-expd-pillar
                className="flex flex-col gap-2.5 border-b border-white/10 pb-6 lg:border-b-0 lg:border-l lg:border-white/10 lg:pb-0 lg:pl-6 lg:first:border-l-0 lg:first:pl-0"
              >
                <span className="text-[0.75rem] font-semibold text-[var(--exp-accent-red)] tabular-nums">
                  {pillar.label}
                </span>
                <h3 className="text-[1.25rem] font-bold tracking-[-0.025em] text-white">
                  {pillar.title}
                </h3>
                <p className="text-[0.9375rem] leading-relaxed text-[var(--about-eyebrow-ink)]">
                  {pillar.detail}
                </p>
              </li>
            ))}
          </ol>

          {/* Clean Next Experience Bar */}
          {nextItem && (
            <div className="mt-14 flex flex-col justify-between gap-4 border-t border-white/10 pt-8 sm:flex-row sm:items-center">
              <div>
                <p className="text-[0.75rem] font-semibold uppercase tracking-[0.14em] text-[var(--about-eyebrow-ink)]">
                  Next Milestone · {nextItem.indexLabel}
                </p>
                <p className="mt-1 text-[1.25rem] font-bold tracking-[-0.025em] text-white">
                  {nextItem.title}
                </p>
              </div>

              <LetsTalkActionButton
                to={`/experience/${nextItem.id}`}
                label={`View ${nextItem.title}`}
                direction="ne"
                size="lg"
                className="self-start sm:self-auto"
              />
            </div>
          )}
        </section>
      </main>

      <PortfolioFooter />
    </div>
  );
}

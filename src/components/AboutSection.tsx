import { Fragment, useLayoutEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { PORTFOLIO } from '../data/portfolio';

gsap.registerPlugin(ScrollTrigger);

const ABOUT_WORDS = PORTFOLIO.aboutSummary.split(' ');

/** Flat, solid geometric plus icon tinted via --about-plus-ink (no gradient). */
function HeroPalettePlusIcon() {
  return (
    <svg
      width="0.46em"
      height="0.46em"
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className="shrink-0 text-[var(--about-plus-ink)]"
    >
      <rect x="10.25" y="2" width="3.5" height="20" fill="currentColor" />
      <rect x="2" y="10.25" width="20" height="3.5" fill="currentColor" />
    </svg>
  );
}

/**
 * Borderless editorial About section combining Oxnod's large statement scale and
 * scroll-scrubbed word revelation with a color palette extracted pixel-by-pixel
 * from the Hero background image (Obsidian + Hero Scarlet #E41802 + Hero Cream).
 */
export function AboutSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const statementRef = useRef<HTMLParagraphElement>(null);
  const statsGridRef = useRef<HTMLDListElement>(null);

  useLayoutEffect(() => {
    const sectionEl = sectionRef.current;
    const statementEl = statementRef.current;
    const statsGridEl = statsGridRef.current;
    if (!sectionEl || !statementEl || !statsGridEl) return;

    let cancelled = false;

    const ctx = gsap.context(() => {
      const mm = gsap.matchMedia();

      mm.add('(min-width: 768px) and (prefers-reduced-motion: no-preference)', () => {
        // 1. Desktop scroll-scrubbed word revelation + Hero-Scarlet f-face circular portrait settle
        const wordEls = gsap.utils.toArray<HTMLElement>('.about-reveal-word', statementEl);
        const faceBadgeEl = statementEl.querySelector<HTMLElement>('.f-face');
        if (faceBadgeEl) {
          gsap.from(faceBadgeEl, {
            scale: 0.84,
            opacity: 0.35,
            duration: 0.8,
            ease: 'power2.out',
            clearProps: 'transform,opacity',
            scrollTrigger: {
              trigger: statementEl,
              start: 'top 90%',
              end: 'top 52%',
              scrub: 1.2,
            },
          });
        }
        if (wordEls.length > 0) {
          gsap.from(wordEls, {
            opacity: 0.2,
            duration: 1,
            stagger: { each: 0.5 },
            ease: 'none',
            scrollTrigger: {
              trigger: statementEl,
              start: 'top bottom',
              end: 'bottom 64%',
              scrub: 2,
            },
          });
        }
      });

      mm.add('(max-width: 767px) and (prefers-reduced-motion: no-preference)', () => {
        // Lightweight one-shot statement reveal on mobile (avoids ~50 continuous scrubbed word tweens)
        gsap.from(statementEl, {
          y: 18,
          opacity: 0.25,
          duration: 0.95,
          ease: 'power2.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: statementEl,
            start: 'top 90%',
            once: true,
          },
        });
      });

      mm.add('(prefers-reduced-motion: no-preference)', () => {
        // 2. Frameless stat columns rise and count up dynamically when entering viewport
        const items = gsap.utils.toArray<HTMLElement>('[data-about-stat]', statsGridEl);
        const slots = gsap.utils.toArray<HTMLElement>('[data-stat-slot]', statsGridEl);
        const valueNodes = gsap.utils.toArray<HTMLElement>('[data-stat-value]', statsGridEl);

        // Reset to 0 only under motion-enabled runtime so static/reduced-motion markup stays populated
        valueNodes.forEach((node) => {
          node.textContent = '0';
        });

        const statsTl = gsap.timeline({
          scrollTrigger: {
            trigger: statsGridEl,
            start: 'top 86%',
            once: true,
          },
        });

        statsTl
          .from(
            items,
            {
              y: 24,
              opacity: 0,
              duration: 0.6,
              stagger: 0.1,
              ease: 'power3.out',
              clearProps: 'transform,opacity',
            },
            0
          )
          .from(
            slots,
            {
              yPercent: 100,
              opacity: 0,
              duration: 0.68,
              stagger: 0.1,
              ease: 'power4.out',
              clearProps: 'transform,opacity',
            },
            0.05
          );

        PORTFOLIO.aboutMetrics.forEach((metric, index) => {
          const targetNode = valueNodes[index];
          if (!targetNode) return;

          const counterProxy = { val: 0 };
          statsTl.to(
            counterProxy,
            {
              val: metric.value,
              duration: metric.value >= 100 ? 1.7 : metric.value >= 10 ? 1.45 : 1.1,
              ease: 'power3.out',
              snap: { val: 1 },
              onUpdate: () => {
                targetNode.textContent = Math.round(counterProxy.val).toLocaleString('en-US');
              },
            },
            0.08 + index * 0.1
          );
        });
      });
    }, sectionRef);

    // Recalculate ScrollTrigger bounds once Archivo finishes loading
    document.fonts?.ready.then(() => {
      if (!cancelled) {
        ScrollTrigger.refresh();
      }
    });

    return () => {
      cancelled = true;
      ctx.revert();
    };
  }, []);

  return (
    <section
      ref={sectionRef}
      id="about"
      data-tone-section="light"
      aria-labelledby="about-heading"
      className="about-section section-anchor mx-auto max-w-[1440px] px-[var(--hero-padding-x)] pt-24 pb-24 md:pt-32 md:pb-32"
    >
      {/* Borderless Editorial Heading */}
      <h2
        id="about-heading"
        className="text-[clamp(1.125rem,1.4vw,1.375rem)] font-semibold tracking-[-0.02em] text-[var(--about-eyebrow-ink)]"
      >
        About
      </h2>

      {/* Asymmetric Statement Row: left negative space + right-aligned large Archivo statement with f-face circular Hero Scarlet badge */}
      <div className="mt-8 grid grid-cols-1 gap-8 md:mt-10 md:grid-cols-[minmax(0,0.28fr)_minmax(0,1fr)]">
        <div className="hidden md:block" aria-hidden="true" />
        <div>
          <p
            ref={statementRef}
            className="max-w-[1020px] text-[clamp(1.875rem,3.45vw,3.125rem)] font-medium leading-[1.15] tracking-[-0.03em] text-[var(--about-statement-ink)]"
          >
            <span className="sr-only">
              Venkata Sai — {PORTFOLIO.aboutSummary}
            </span>
            <span aria-hidden="true">
              <span className="about-reveal-word">Venkata</span>{' '}
              <span className="about-reveal-word">Sai</span>
              <span className="f-face">
                <img
                  src="/assets/about-face-badge.png"
                  alt=""
                  width={512}
                  height={512}
                  loading="eager"
                  decoding="sync"
                  draggable={false}
                  className="f-face__img"
                />
              </span>
              <span className="about-reveal-word">—</span>{' '}
              {ABOUT_WORDS.map((word, index) => (
                <Fragment key={`${word}-${index}`}>
                  <span className="about-reveal-word">{word}</span>
                  {index < ABOUT_WORDS.length - 1 ? ' ' : null}
                </Fragment>
              ))}
            </span>
          </p>
        </div>
      </div>

      {/* 3-Column Borderless Stat Row (no horizontal bars, generous spacing, flat #E41802 hero scarlet plus) */}
      <dl
        ref={statsGridRef}
        className="mt-16 grid grid-cols-1 gap-12 sm:grid-cols-3 md:mt-24 md:gap-16 lg:gap-20"
      >
        {PORTFOLIO.aboutMetrics.map((metric) => (
          <div key={metric.id} data-about-stat className="py-1">
            <dt className="mb-3.5 text-[0.9375rem] font-medium leading-snug tracking-[-0.01em] text-[var(--about-stat-label-ink)] md:text-[1.0625rem]">
              {metric.label}
            </dt>
            <dd className="overflow-hidden">
              <span className="sr-only">
                {metric.value}
                {metric.suffix ?? ''}
              </span>
              <span
                data-stat-slot
                aria-hidden="true"
                className="inline-flex items-center gap-2 text-[clamp(2.75rem,4.2vw,3.875rem)] font-bold leading-[0.94] tracking-[-0.035em] text-[var(--about-stat-value-ink)] tabular-nums"
              >
                <span className="inline-grid align-baseline [contain:layout_style]">
                  <span className="invisible col-start-1 row-start-1" aria-hidden="true">
                    {metric.value.toLocaleString('en-US')}
                  </span>
                  <span data-stat-value className="col-start-1 row-start-1 text-left">
                    {metric.value}
                  </span>
                </span>
                {metric.suffix ? <HeroPalettePlusIcon /> : null}
              </span>
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

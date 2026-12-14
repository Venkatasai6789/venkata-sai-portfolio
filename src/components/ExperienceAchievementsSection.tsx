import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Link } from 'react-router-dom';
import { PORTFOLIO } from '../data/portfolio';
import { createDirectionalFillController } from '../lib/melon-effects';
import { ExperienceCursorPreview } from './ExperienceCursorPreview';

gsap.registerPlugin(ScrollTrigger);

/**
 * Minimal full-width Experience & Achievements editorial list placed seamlessly
 * after Selected Projects. Uses Hero Cream (--about-eyebrow-ink) descriptions,
 * GSAP ScrollTrigger staggered entrance, Ashish Tewari .ix-hl crimson highlight glide,
 * unobstructive .prev cursor preview, and direct per-milestone navigation to /experience/:id.
 */
export function ExperienceAchievementsSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const exitParallaxRef = useRef<HTMLDivElement>(null);
  const exitBgRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const linkRefs = useRef<(HTMLAnchorElement | null)[]>([]);

  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);

  const items = PORTFOLIO.experienceAchievements;

  // GSAP ScrollTrigger entrance choreography + Experience-exit 5-column stepped scroll wipe
  useLayoutEffect(() => {
    const sectionEl = sectionRef.current;
    if (!sectionEl) return;

    let cancelled = false;

    const createExitWipeTimeline = (
      heights: readonly [string, string, string],
      parallaxY: number,
      parallaxOpacity: number
    ) => {
      const exitBg = exitBgRef.current;
      const parallaxEl = exitParallaxRef.current;
      if (!exitBg) return;

      const q = gsap.utils.selector(exitBg);
      const exitTl = gsap.timeline({
        scrollTrigger: {
          trigger: exitBg,
          start: 'top bottom',
          end: 'top top',
          scrub: 0.85,
        },
      });

      exitTl
        .to(q('[data-exp-col-1]'), { height: heights[0], duration: 1, ease: 'none' }, 0)
        .to(q('[data-exp-col-2]'), { height: heights[1], duration: 1, ease: 'none' }, 0)
        .to(q('[data-exp-col-3]'), { height: heights[2], duration: 1, ease: 'none' }, 0);

      if (parallaxEl) {
        exitTl.to(
          parallaxEl,
          { y: parallaxY, opacity: parallaxOpacity, duration: 1, ease: 'none' },
          0
        );
      }
    };

    const ctx = gsap.context(() => {
      const mm = gsap.matchMedia();

      mm.add('(prefers-reduced-motion: no-preference)', () => {
        gsap.from('[data-exp-head]', {
          y: 28,
          opacity: 0,
          duration: 0.72,
          stagger: 0.08,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: sectionEl,
            start: 'top 86%',
            once: true,
          },
        });

        gsap.from('.exp-row', {
          y: 26,
          opacity: 0,
          duration: 0.68,
          stagger: 0.065,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: listRef.current,
            start: 'top 88%',
            once: true,
          },
        });
      });

      mm.add('(min-width: 992px) and (prefers-reduced-motion: no-preference)', () => {
        createExitWipeTimeline(
          [
            'clamp(14rem, 30svh, 24rem)',
            'clamp(22rem, 46svh, 36rem)',
            'clamp(34rem, 70svh, 52rem)',
          ],
          -48,
          0.45
        );
      });

      mm.add('(max-width: 991px) and (prefers-reduced-motion: no-preference)', () => {
        createExitWipeTimeline(['12svh', '20svh', '30svh'], -28, 0.55);
      });
    }, sectionRef);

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

  // Directional edge-aware crimson wipe matching SkillsSection (src/lib/melon-effects.ts)
  useEffect(() => {
    const rows = linkRefs.current.filter((el): el is HTMLAnchorElement => Boolean(el));
    if (!rows.length) return;

    const reducedMq = window.matchMedia('(prefers-reduced-motion: reduce)');
    let fills: { destroy: () => void } | null = null;

    const mountFills = () => {
      fills?.destroy();
      fills = createDirectionalFillController(rows, reducedMq.matches);
    };

    mountFills();
    reducedMq.addEventListener('change', mountFills);

    return () => {
      reducedMq.removeEventListener('change', mountFills);
      fills?.destroy();
    };
  }, []);

  useEffect(() => {
    const onScroll = () => {
      if (hoveredIndex === null) return;
      const el = listRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      if (rect.bottom < 0 || rect.top > window.innerHeight) {
        setHoveredIndex(null);
      }
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
    };
  }, [hoveredIndex]);

  return (
    <section
      ref={sectionRef}
      id="experience"
      aria-labelledby="experience-heading"
      className="section-anchor relative w-full overflow-hidden bg-[var(--surface-page)]"
    >
      <div className="mx-auto max-w-[1440px] border-t border-white/10">
        <div
          ref={exitParallaxRef}
          className="relative z-10 px-[var(--hero-padding-x)] pt-10 pb-24 will-change-transform md:pt-14 md:pb-32"
        >
          {/* Clean Editorial Header */}
          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
            <div data-exp-head>
              <h2
                id="experience-heading"
                className="text-[clamp(2.25rem,1rem+3.4vw,4.5rem)] font-bold leading-[0.96] tracking-[-0.04em] text-white"
              >
                Experience &amp; Achievements
                <sup className="ml-2 align-top text-[0.28em] font-medium tracking-normal text-[var(--about-eyebrow-ink)] tabular-nums">
                  ({String(items.length).padStart(2, '0')})
                </sup>
              </h2>
            </div>

            <p
              data-exp-head
              className="max-w-[40ch] text-[clamp(1rem,0.4vw+0.9rem,1.25rem)] font-medium leading-[1.4] tracking-[-0.015em] text-[var(--about-eyebrow-ink)] lg:text-right"
            >
              Club portals, community radio, national hackathon podiums, and a published Indian patent.
            </p>
          </div>

          {/* Minimal 3-Column Full-Width List with Skills-Matched Directional Hover Wipe */}
          <div
            ref={listRef}
            className="exp-list mt-10 md:mt-12"
            onPointerLeave={() => setHoveredIndex(null)}
            onBlur={(event) => {
              if (!listRef.current?.contains(event.relatedTarget as Node | null)) {
                setHoveredIndex(null);
              }
            }}
          >
            {items.map((item, index) => {
              const isActive = hoveredIndex === index;

              return (
                <article
                  key={item.id}
                  className={`exp-row${isActive ? ' is-active' : ''}`}
                  onPointerEnter={(event) => {
                    if (event.pointerType === 'mouse' && window.innerWidth >= 1000) {
                      setHoveredIndex(index);
                    }
                  }}
                >
                  <Link
                    ref={(el) => {
                      linkRefs.current[index] = el;
                    }}
                    to={`/experience/${item.id}`}
                    aria-label={`${item.indexLabel}: ${item.title}`}
                    onFocus={(event) => {
                      if (
                        event.currentTarget.matches(':focus-visible') &&
                        window.innerWidth >= 1000
                      ) {
                        setHoveredIndex(index);
                      }
                    }}
                    className="exp-row-link"
                  >
                    <span className="hb-fill" aria-hidden="true" />
                    <span className="exp-row-index">{item.indexLabel}</span>
                    <h3 className="exp-row-title">{item.title}</h3>
                    <p className="exp-row-desc">{item.summary}</p>
                  </Link>
                </article>
              );
            })}
          </div>
        </div>
      </div>

      <ExperienceCursorPreview
        containerRef={listRef}
        items={items}
        activeIndex={hoveredIndex}
      />

      {/* Experience-Exit 5-Column Stepped Scroll Wipe matching Warm Ember-Obsidian Skills surface */}
      <div ref={exitBgRef} className="exp-exit-bg" aria-hidden="true">
        <div data-exp-col-1="" className="exp-exit-col" />
        <div data-exp-col-2="" className="exp-exit-col" />
        <div data-exp-col-3="" className="exp-exit-col" />
        <div data-exp-col-2="" className="exp-exit-col" />
        <div data-exp-col-1="" className="exp-exit-col" />
      </div>
    </section>
  );
}

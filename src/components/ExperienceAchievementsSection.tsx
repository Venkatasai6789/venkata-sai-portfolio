import { useEffect, useLayoutEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { PORTFOLIO, type MelonMilestoneItem } from '../data/portfolio';
import { runLiquidHeadingReveal } from '../lib/melon-effects';

gsap.registerPlugin(ScrollTrigger);

interface MelonSplitBlockProps {
  headingId: string;
  title: string;
  liquidFilterId: string;
  items: readonly MelonMilestoneItem[];
  variant: 'experience' | 'achievements';
}

/**
 * Reusable Melon Studio 12-column asymmetric split block (.f-split / .f-xp):
 * giant left-hand Archivo display heading with SVG liquid blur reveal paired
 * with right-hand 1px ruled rows containing crisp square white logo tiles,
 * concise single-line role/impact descriptions, and right-aligned periods.
 */
function MelonSplitBlock({
  headingId,
  title,
  liquidFilterId,
  items,
  variant,
}: MelonSplitBlockProps) {
  const blockRef = useRef<HTMLDivElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const listRef = useRef<HTMLOListElement>(null);

  useEffect(() => {
    const headingEl = headingRef.current;
    if (!headingEl) return;

    const reducedMq = window.matchMedia('(prefers-reduced-motion: reduce)');
    let cleanupLiquid: (() => void) | null = null;

    const mountLiquid = () => {
      cleanupLiquid?.();
      cleanupLiquid = runLiquidHeadingReveal(headingEl, liquidFilterId, reducedMq.matches);
    };

    mountLiquid();
    reducedMq.addEventListener('change', mountLiquid);

    return () => {
      reducedMq.removeEventListener('change', mountLiquid);
      cleanupLiquid?.();
    };
  }, [liquidFilterId]);

  useLayoutEffect(() => {
    const blockEl = blockRef.current;
    const listEl = listRef.current;
    if (!blockEl || !listEl) return;

    let cancelled = false;

    const ctx = gsap.context(() => {
      const mm = gsap.matchMedia();

      mm.add('(prefers-reduced-motion: no-preference)', () => {
        const rows = gsap.utils.toArray<HTMLElement>('.exp-melon-row', listEl);

        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: listEl,
            start: 'top 86%',
            once: true,
          },
        });

        rows.forEach((row, index) => {
          const offset = index * 0.05;
          const rule = row.querySelector<HTMLElement>('.exp-melon-rule');
          const revealTargets = row.querySelectorAll<HTMLElement>(
            '.exp-melon-tile, .exp-melon-company, .exp-melon-role, .exp-melon-years'
          );

          if (rule) {
            tl.from(
              rule,
              {
                scaleX: 0,
                transformOrigin: '0% 50%',
                duration: 0.65,
                ease: 'power3.out',
                clearProps: 'transform',
              },
              offset
            );
          }

          if (revealTargets.length > 0) {
            tl.from(
              revealTargets,
              {
                y: 8,
                opacity: 0,
                duration: 0.52,
                stagger: 0.035,
                ease: 'power3.out',
                clearProps: 'transform,opacity',
              },
              offset + 0.04
            );
          }
        });
      });
    }, blockRef);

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
    <div
      ref={blockRef}
      className={`exp-split exp-split--${variant}`}
    >
      <div className="exp-split-grid mx-auto max-w-[1440px]">
        <header className="exp-split-head">
          <h2 ref={headingRef} id={headingId} className="exp-split-title">
            {title}
          </h2>
        </header>

        <div className="exp-split-body">
          <ol ref={listRef} className="exp-melon-list">
            {items.map((item) => (
              <li key={item.id} className="exp-melon-row">
                <span className="exp-melon-rule" aria-hidden="true" />
                <div className="exp-melon-main">
                  <div className="exp-melon-tile">
                    <img
                      src={item.logo.src}
                      alt={item.logo.alt}
                      width={item.logo.width}
                      height={item.logo.height}
                      loading="eager"
                      decoding="sync"
                      draggable={false}
                      className="exp-melon-tile-img"
                    />
                  </div>
                  <div className="exp-melon-text">
                    <h3 className="exp-melon-company">{item.title}</h3>
                    <p className="exp-melon-role">{item.summary}</p>
                  </div>
                  <span className="exp-melon-years">{item.period}</span>
                </div>
              </li>
            ))}

            <li className="exp-melon-row exp-melon-row--end" aria-hidden="true">
              <span className="exp-melon-rule" />
            </li>
          </ol>
        </div>
      </div>
    </div>
  );
}

/**
 * Stacked Melon Studio Experience (Light #FAF1EA) and Achievements (Dark #0A0808)
 * split sections connected by the 5-column stepped exit wipe (.exp-bg) at the
 * bottom of Experience so the dark theme begins cleanly at Achievements and
 * continues seamlessly through Skills, Gallery, and Footer.
 */
export function ExperienceAchievementsSection() {
  const experienceRef = useRef<HTMLElement>(null);
  const expBgRef = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const sectionEl = experienceRef.current;
    const expBg = expBgRef.current;
    if (!sectionEl || !expBg) return;

    let cancelled = false;

    const ctx = gsap.context(() => {
      const mm = gsap.matchMedia();

      // Reverse Hero->About 5-column stepped scroll wipe (desktop >= 992px, GPU scaleY synced to --f-bg)
      mm.add('(min-width: 992px) and (prefers-reduced-motion: no-preference)', () => {
        const q = gsap.utils.selector(expBg);
        const items = q('.bg-item');
        gsap.set(items, { scaleY: 0, transformOrigin: '50% 100%' });

        const expExitTl = gsap.timeline({
          scrollTrigger: {
            trigger: sectionEl,
            start: 'bottom bottom',
            end: 'bottom 32%',
            scrub: true,
          },
        });

        expExitTl.to(items, { scaleY: 1, duration: 1, ease: 'none' }, 0);
      });
    }, experienceRef);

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
    <>
      <section
        ref={experienceRef}
        id="experience"
        data-tone-section="light"
        aria-labelledby="experience-heading"
        className="exp-light-stage section-anchor relative w-full overflow-hidden text-[var(--f-fg)]"
      >
        <MelonSplitBlock
          headingId="experience-heading"
          title="Experience"
          liquidFilterId="liquid-experience"
          items={PORTFOLIO.experiences}
          variant="experience"
        />

        {/* 5-Column Stepped Scroll Wipe bridging Light Experience into Dark Achievements */}
        <div ref={expBgRef} className="exp-bg" aria-hidden="true">
          <div data-item-1="" className="bg-item" style={{ height: '28rem' }} />
          <div data-item-2="" className="bg-item" style={{ height: '38rem' }} />
          <div data-item-3="" className="bg-item" style={{ height: '52rem' }} />
          <div data-item-2="" className="bg-item" style={{ height: '38rem' }} />
          <div data-item-1="" className="bg-item" style={{ height: '28rem' }} />
        </div>
      </section>

      <section
        id="achievements"
        data-tone-section="dark"
        aria-labelledby="achievements-heading"
        className="exp-dark-stage section-anchor relative z-10 -mt-px w-full overflow-hidden text-[var(--f-fg)]"
      >
        <MelonSplitBlock
          headingId="achievements-heading"
          title="Achievements"
          liquidFilterId="liquid-achievements"
          items={PORTFOLIO.achievements}
          variant="achievements"
        />
      </section>
    </>
  );
}

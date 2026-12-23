import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { PORTFOLIO, type SkillCategoryId } from '../data/portfolio';
import { createMelonPeekController, type MelonPeekController } from '../lib/melon-burn';
import { createDirectionalFillController, runLiquidHeadingReveal } from '../lib/melon-effects';
import { SkillsCategoryVisual } from './SkillsCategoryVisual';

gsap.registerPlugin(ScrollTrigger);

/**
 * Minimal Skills showcase combining Melon's 12-column sticky 4:5 WebGL ember
 * burn-through poster stage, directional edge-aware crimson row wipes, and
 * SVG liquid heading blur reveal with Luke Baffait's pure typographic right-hand
 * accordion and +/- morphing cross icon on --skills-bg (#1b100e).
 */
export function SkillsSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const skillsBgRef = useRef<HTMLDivElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const frameRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLOListElement>(null);
  const headerRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const bodyRefs = useRef<(HTMLDivElement | null)[]>([]);

  const peekRef = useRef<MelonPeekController | null>(null);
  const prevOpenIdRef = useRef<SkillCategoryId | null>(PORTFOLIO.skills[0].id);
  const pinnedIdRef = useRef<SkillCategoryId>(PORTFOLIO.skills[0].id);

  const [openId, setOpenId] = useState<SkillCategoryId | null>(PORTFOLIO.skills[0].id);

  // Initialize Melon WebGL ember burn-through preview, directional row wipes & liquid heading
  useEffect(() => {
    const headingEl = headingRef.current;
    const frameEl = frameRef.current;
    const rows = headerRefs.current.filter((el): el is HTMLButtonElement => Boolean(el));
    if (!frameEl || !rows.length) return;

    const reducedMq = window.matchMedia('(prefers-reduced-motion: reduce)');
    let peek: MelonPeekController | null = null;
    let fills: { destroy: () => void } | null = null;
    let cleanupLiquid: (() => void) | null = null;

    const mountControllers = () => {
      peek?.destroy();
      fills?.destroy();
      cleanupLiquid?.();

      const reduced = reducedMq.matches;
      const enableDesktopPeek =
        window.matchMedia('(min-width: 992px)').matches &&
        window.matchMedia('(hover: hover) and (pointer: fine)').matches;

      if (enableDesktopPeek) {
        peek = createMelonPeekController(frameEl, {
          reducedMotion: reduced,
        });
        peekRef.current = peek;
        peek.setImmediate(pinnedIdRef.current);
      } else {
        peek = null;
        peekRef.current = null;
      }

      fills = createDirectionalFillController(rows, reduced);

      if (headingEl) {
        cleanupLiquid = runLiquidHeadingReveal(headingEl, 'liquid-skills', reduced);
      }
    };

    const desktopMq = window.matchMedia('(min-width: 992px)');
    mountControllers();
    reducedMq.addEventListener('change', mountControllers);
    desktopMq.addEventListener('change', mountControllers);

    return () => {
      reducedMq.removeEventListener('change', mountControllers);
      desktopMq.removeEventListener('change', mountControllers);
      peek?.destroy();
      peekRef.current = null;
      fills?.destroy();
      cleanupLiquid?.();
    };
  }, []);

  // 5-Column Stepped Scroll Wipe bridging Dark Skills into Light Gallery (desktop >= 992px, synced to --f-bg)
  useLayoutEffect(() => {
    const sectionEl = sectionRef.current;
    const skillsBg = skillsBgRef.current;
    if (!sectionEl || !skillsBg) return;

    const ctx = gsap.context(() => {
      const mm = gsap.matchMedia();

      mm.add('(min-width: 992px) and (prefers-reduced-motion: no-preference)', () => {
        const q = gsap.utils.selector(skillsBg);
        const skillsExitTl = gsap.timeline({
          scrollTrigger: {
            trigger: sectionEl,
            start: 'bottom bottom',
            end: 'bottom 32%',
            scrub: true,
          },
        });

        skillsExitTl
          .to(q('[data-item-1]'), { height: '28rem', duration: 1, ease: 'none' }, 0)
          .to(q('[data-item-2]'), { height: '38rem', duration: 1, ease: 'none' }, 0)
          .to(q('[data-item-3]'), { height: '52rem', duration: 1, ease: 'none' }, 0);
      });
    }, sectionRef);

    return () => {
      ctx.revert();
    };
  }, []);

  // Initialize first Luke accordion group open and refresh ScrollTrigger on font ready
  useLayoutEffect(() => {
    let cancelled = false;

    PORTFOLIO.skills.forEach((group, index) => {
      const bodyEl = bodyRefs.current[index];
      if (!bodyEl) return;
      if (group.id === PORTFOLIO.skills[0].id) {
        gsap.set(bodyEl, { height: 'auto' });
      } else {
        gsap.set(bodyEl, { height: 0 });
      }
    });

    document.fonts?.ready.then(() => {
      if (!cancelled) {
        ScrollTrigger.refresh();
      }
    });

    return () => {
      cancelled = true;
    };
  }, []);

  // Exact Luke Baffait GSAP accordion height reveal (0.45s power3.inOut)
  useLayoutEffect(() => {
    const prevId = prevOpenIdRef.current;
    if (prevId === openId) return;
    prevOpenIdRef.current = openId;

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const prevIndex = prevId
      ? PORTFOLIO.skills.findIndex((group) => group.id === prevId)
      : -1;
    const nextIndex = openId
      ? PORTFOLIO.skills.findIndex((group) => group.id === openId)
      : -1;

    const prevBody = prevIndex >= 0 ? bodyRefs.current[prevIndex] : null;
    const nextBody = nextIndex >= 0 ? bodyRefs.current[nextIndex] : null;

    if (reduced) {
      if (prevBody) gsap.set(prevBody, { height: 0 });
      if (nextBody) gsap.set(nextBody, { height: 'auto' });
      ScrollTrigger.refresh();
      return;
    }

    if (prevBody) {
      gsap.set(prevBody, { height: prevBody.scrollHeight });
      gsap.to(prevBody, {
        height: 0,
        duration: 0.45,
        ease: 'power3.inOut',
        overwrite: 'auto',
        onComplete: () => {
          if (!nextBody) ScrollTrigger.refresh();
        },
      });
    }

    if (nextBody) {
      const targetHeight = nextBody.scrollHeight;
      gsap.fromTo(
        nextBody,
        { height: 0 },
        {
          height: targetHeight,
          duration: 0.45,
          ease: 'power3.inOut',
          overwrite: 'auto',
          onComplete: () => {
            gsap.set(nextBody, { height: 'auto' });
            ScrollTrigger.refresh();
          },
        }
      );
    }
  }, [openId]);

  const handleHeaderHover = (id: SkillCategoryId, buttonEl: HTMLButtonElement | null) => {
    const peek = peekRef.current;
    if (!peek || !buttonEl) return;
    peek.show(id, peek.originFromRow(buttonEl));
  };

  const handleListLeave = () => {
    const peek = peekRef.current;
    if (!peek) return;
    peek.show(pinnedIdRef.current, { x: 0.96, y: 0.5 });
  };

  const handleToggleGroup = (id: SkillCategoryId, buttonEl: HTMLButtonElement | null) => {
    pinnedIdRef.current = id;
    if (peekRef.current && buttonEl) {
      peekRef.current.show(id, peekRef.current.originFromRow(buttonEl));
    }
    setOpenId((prev) => (prev === id ? null : id));
  };

  return (
    <section
      ref={sectionRef}
      id="skills"
      data-tone-section="dark"
      aria-labelledby="skills-heading"
      className="skills-dark-stage section-anchor relative z-10 -mt-px w-full text-[var(--skills-ink)]"
    >
      <div className="skills-grid mx-auto max-w-[1440px]">
        {/* Melon Header Row: Pure Monumental Heading with SVG Liquid Reveal */}
        <header className="skills-head">
          <h2 ref={headingRef} id="skills-heading" className="skills-title">
            Skills
          </h2>
        </header>

        {/* Left Column: Pure Melon Sticky 4:5 WebGL Ember Burn-Through Poster Stage (>= 810px) */}
        <div className="skills-peek" aria-hidden="true">
          <div
            ref={frameRef}
            className="skills-peek-frame pfx"
            data-post={PORTFOLIO.skills[0].id}
          >
            {PORTFOLIO.skills.map((group, index) => (
              <SkillsCategoryVisual
                key={group.id}
                group={group}
                isDefault={index === 0}
              />
            ))}
          </div>
        </div>

        {/* Right Column: Minimal Luke Baffait Accordion + Melon Row Geometry & Directional Hover Wipe */}
        <ol
          ref={listRef}
          className="skills-list"
          onPointerLeave={handleListLeave}
          onBlur={(event) => {
            if (!listRef.current?.contains(event.relatedTarget as Node | null)) {
              handleListLeave();
            }
          }}
        >
          {PORTFOLIO.skills.map((group, index) => {
            const isOpen = openId === group.id;
            const headerId = `skill-header-${group.id}`;
            const panelId = `skill-panel-${group.id}`;

            return (
              <li
                key={group.id}
                className="skills-row skill-group"
                data-open={isOpen ? 'true' : 'false'}
              >
                <span className="skills-rule" aria-hidden="true" />

                <h3 className="m-0">
                  <button
                    ref={(el) => {
                      headerRefs.current[index] = el;
                    }}
                    id={headerId}
                    type="button"
                    aria-expanded={isOpen}
                    aria-controls={panelId}
                    className="skill-header"
                    onPointerEnter={(event) => {
                      if (event.pointerType === 'mouse') {
                        handleHeaderHover(group.id, event.currentTarget);
                      }
                    }}
                    onFocus={(event) => {
                      if (event.currentTarget.matches(':focus-visible')) {
                        handleHeaderHover(group.id, event.currentTarget);
                      }
                    }}
                    onClick={(event) => handleToggleGroup(group.id, event.currentTarget)}
                  >
                    <span className="hb-fill" aria-hidden="true" />

                    <span className="skill-header-title">{group.category}</span>

                    <span className="skill-header-icon" aria-hidden="true" />
                  </button>
                </h3>

                <div
                  ref={(el) => {
                    bodyRefs.current[index] = el;
                  }}
                  id={panelId}
                  role="region"
                  aria-labelledby={headerId}
                  aria-hidden={!isOpen}
                  className="skill-body"
                >
                  <div className="skill-body-inner">
                    <ul className="skill-body-list">
                      {group.items.map((item) => (
                        <li key={item}>{item}</li>
                      ))}
                    </ul>

                    <div className="skills-mobile-thumb" aria-hidden="true">
                      <img
                        src={group.posterImage.src}
                        alt=""
                        width={group.posterImage.width}
                        height={group.posterImage.height}
                        loading="eager"
                        decoding="sync"
                        draggable={false}
                        className="h-full w-full object-cover"
                      />
                    </div>
                  </div>
                </div>
              </li>
            );
          })}

          <li className="skills-row skills-row--end" aria-hidden="true">
            <span className="skills-rule" />
          </li>
        </ol>
      </div>

      {/* 5-Column Stepped Scroll Wipe bridging Dark Skills into Light Gallery */}
      <div ref={skillsBgRef} className="skills-bg" aria-hidden="true">
        <div data-item-1="" className="bg-item" />
        <div data-item-2="" className="bg-item" />
        <div data-item-3="" className="bg-item" />
        <div data-item-2="" className="bg-item" />
        <div data-item-1="" className="bg-item" />
      </div>
    </section>
  );
}

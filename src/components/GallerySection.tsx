import { Fragment, useEffect, useLayoutEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import {
  PORTFOLIO,
  type GalleryItem,
  type GalleryProjectId,
} from '../data/portfolio';
import type { GalleryHelixController } from '../lib/gallery-helix';
import { GalleryLightbox } from './GalleryLightbox';

gsap.registerPlugin(ScrollTrigger);

const GALLERY_ITEMS = PORTFOLIO.gallery.items;
const GALLERY_PROJECTS = PORTFOLIO.gallery.projects;
const PHRASE_LINES = PORTFOLIO.gallery.phraseLines;
const TOTAL_WORDS = PHRASE_LINES.reduce(
  (sum, line) => sum + line.split(' ').length,
  0
);
const BLUR_SLICES = [0, 1, 2, 3, 4] as const;

/**
 * 6G Studio-inspired 3D cylindrical Gallery featuring all 30 project posters
 * across Incident Response AI, Sentinel Forensics, P.U.L.S.E., NetFuse, KICKS,
 * and Kalasalingam Radio. Includes a curved architectural grid, 4-column calm
 * cylinder orbit, centered 2-line blur-reveal statement, interactive project
 * rail, Zero Gravity drift toggle, and orchestrated intro/outro choreography.
 */
export function GallerySection() {
  const sectionRef = useRef<HTMLElement>(null);
  const backCanvasRef = useRef<HTMLCanvasElement>(null);
  const frontCanvasRef = useRef<HTMLCanvasElement>(null);
  const phraseRef = useRef<HTMLParagraphElement>(null);
  const hudLeftRef = useRef<HTMLDivElement>(null);
  const hudRightRef = useRef<HTMLElement>(null);
  const hudBotLeftRef = useRef<HTMLDivElement>(null);
  const hudBotRightRef = useRef<HTMLDivElement>(null);
  const cursorRef = useRef<HTMLDivElement>(null);
  const cursorProjectRef = useRef<HTMLSpanElement>(null);
  const cursorTitleRef = useRef<HTMLSpanElement>(null);
  const counterNumRef = useRef<HTMLSpanElement>(null);
  const counterTotalRef = useRef<HTMLSpanElement>(null);
  const counterProjectRef = useRef<HTMLSpanElement>(null);
  const helixRef = useRef<GalleryHelixController | null>(null);

  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const [activeProject, setActiveProject] = useState<'all' | GalleryProjectId>('all');
  const [zeroGravity, setZeroGravity] = useState(false);
  const latestFilterRef = useRef<'all' | GalleryProjectId>('all');
  const latestGravityRef = useRef(false);
  const [reducedMotion, setReducedMotion] = useState(() =>
    typeof window !== 'undefined'
      ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
      : false
  );
  const [webglFailed, setWebglFailed] = useState(false);

  const selectedItem: GalleryItem | null =
    selectedIndex !== null ? (GALLERY_ITEMS[selectedIndex] ?? null) : null;

  const filteredFallbackItems =
    activeProject === 'all'
      ? GALLERY_ITEMS
      : GALLERY_ITEMS.filter((entry) => entry.projectId === activeProject);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = (event: MediaQueryListEvent) => {
      setReducedMotion(event.matches);
      helixRef.current?.setReducedMotion(event.matches);
    };
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  useEffect(() => {
    latestFilterRef.current = activeProject;
    helixRef.current?.setActiveProject(activeProject);
    if (activeProject !== 'all') {
      const proj = GALLERY_PROJECTS.find((entry) => entry.id === activeProject);
      if (counterNumRef.current) counterNumRef.current.textContent = '05';
      if (counterTotalRef.current) counterTotalRef.current.textContent = ' / 05';
      if (counterProjectRef.current && proj) counterProjectRef.current.textContent = proj.label;
    } else if (counterTotalRef.current) {
      counterTotalRef.current.textContent = ' / 30';
    }
  }, [activeProject]);

  useEffect(() => {
    latestGravityRef.current = zeroGravity;
    helixRef.current?.setZeroGravity(zeroGravity);
  }, [zeroGravity]);

  // Initialize Three.js 6G Studio cylindrical gallery lazily off critical path
  useEffect(() => {
    if (reducedMotion || webglFailed) return;
    const frontEl = frontCanvasRef.current;
    const backEl = backCanvasRef.current;
    if (!frontEl || !backEl) return;

    let cancelled = false;
    let controller: GalleryHelixController | null = null;
    let resizeObserver: ResizeObserver | null = null;

    import('../lib/gallery-helix')
      .then(({ createGalleryHelixController }) => {
        if (cancelled) return;
        controller = createGalleryHelixController({
          frontCanvas: frontEl,
          backCanvas: backEl,
          items: GALLERY_ITEMS,
          reducedMotion,
          onCardHover: ({ item, clientX, clientY }) => {
            const cursorEl = cursorRef.current;
            const projEl = cursorProjectRef.current;
            const titleEl = cursorTitleRef.current;
            if (!cursorEl) return;
            if (!item) {
              cursorEl.classList.remove('is-active');
              return;
            }
            if (projEl) projEl.textContent = item.projectTitle;
            if (titleEl) titleEl.textContent = item.title;
            cursorEl.style.transform = `translate3d(${clientX.toFixed(1)}px, ${clientY.toFixed(1)}px, 0)`;
            cursorEl.classList.add('is-active');
          },
          onCardClick: (item) => {
            const idx = GALLERY_ITEMS.findIndex((entry) => entry.id === item.id);
            if (idx >= 0) {
              setSelectedIndex(idx);
            }
          },
          onActiveWaveChange: ({ item }) => {
            if (counterNumRef.current) {
              counterNumRef.current.textContent = item.indexLabel;
            }
            if (counterProjectRef.current) {
              counterProjectRef.current.textContent = item.projectTitle;
            }
          },
        });
        controller.setActiveProject(latestFilterRef.current);
        controller.setZeroGravity(latestGravityRef.current);
        helixRef.current = controller;

        resizeObserver = new ResizeObserver(() => {
          controller?.resize();
        });
        resizeObserver.observe(frontEl);
      })
      .catch(() => {
        if (!cancelled) {
          setWebglFailed(true);
        }
      });

    return () => {
      cancelled = true;
      resizeObserver?.disconnect();
      controller?.destroy();
      helixRef.current = null;
    };
  }, [reducedMotion, webglFailed]);

  // Orchestrated Intro -> Word-Blur Phrase -> Outro Choreography via GSAP ScrollTrigger
  useLayoutEffect(() => {
    if (reducedMotion || webglFailed) return;
    const sectionEl = sectionRef.current;
    const phraseEl = phraseRef.current;
    if (!sectionEl || !phraseEl) return;

    let cancelled = false;
    const wordEls = Array.from(
      phraseEl.querySelectorAll<HTMLElement>('.gallery-phrase-word')
    );
    const hudNodes = [
      hudLeftRef.current,
      hudRightRef.current,
      hudBotLeftRef.current,
      hudBotRightRef.current,
    ].filter((el): el is HTMLElement => Boolean(el));

    const skipBlur =
      window.matchMedia('(max-width: 767px)').matches ||
      window.matchMedia('(pointer: coarse)').matches;

    const easeOutCubic = (t: number) => 1 - Math.pow(1 - t, 3);
    const easeInQuad = (t: number) => t * t;
    const clamp01 = (v: number) => Math.max(0, Math.min(1, v));

    const renderSceneChoreography = (progress: number) => {
      // Phase 1 — Intro arrival (0.00 -> 0.14): smooth settle from peek into full room
      const introP = easeOutCubic(clamp01(progress / 0.14));
      // Phase 3 — Outro curtain exit (0.84 -> 0.99): clean dissolve & upward exit before Footer lifts
      const outroRaw = clamp01((progress - 0.84) / 0.15);
      const outroP = easeInQuad(outroRaw);

      helixRef.current?.setAtmosphere({ intro: introP, outro: outroP });

      // Centered 2-line phrase: refined legible silhouette on landing -> slow word-by-word unblur -> clean outro lift
      const revealP = clamp01((progress - 0.02) / 0.50);
      wordEls.forEach((w, wi) => {
        const baseFloor = wi < 6 ? 0.62 : 0.24;
        const wordT = revealP * (TOTAL_WORDS + 3.0) - wi;
        const localP = clamp01(wordT / 2.6);
        const easedW = easeOutCubic(localP);
        const opacity = baseFloor + (1 - baseFloor) * easedW;
        w.style.opacity = opacity.toFixed(3);
        if (!skipBlur) {
          const maxBlur = wi < 6 ? 1.8 : 5.2;
          const blurPx = maxBlur * (1 - easedW);
          w.style.filter = `blur(${blurPx.toFixed(1)}px)`;
        }
      });

      const introShiftY = (1 - introP) * (skipBlur ? 12 : 20);
      const driftY = (0.5 - progress) * (skipBlur ? 12 : 18);
      const outroShiftY = -outroP * (skipBlur ? 22 : 34);
      const phraseY = introShiftY + driftY + outroShiftY;
      const phraseAlpha = clamp01((0.86 + 0.14 * introP) * (1 - outroP));
      phraseEl.style.transform = `translate3d(0, ${phraseY.toFixed(1)}px, 0)`;
      phraseEl.style.opacity = phraseAlpha.toFixed(3);
      if (!skipBlur && outroP > 0.01) {
        phraseEl.style.filter = `blur(${(outroP * 4).toFixed(1)}px)`;
      } else if (!skipBlur) {
        phraseEl.style.filter = 'none';
      }

      // Clean unclipped HUD arrival (Intro) & synchronized fade-lift exit (Outro finishes cleanly by 0.966)
      hudNodes.forEach((el, idx) => {
        const staggerIn = idx * 0.02;
        const staggerOut = idx * 0.012;
        const hIn = easeOutCubic(clamp01((progress - staggerIn) / 0.11));
        const hOut = easeInQuad(clamp01((progress - (0.83 + staggerOut)) / 0.10));
        const vis = clamp01((0.82 + 0.18 * hIn) * (1 - hOut));
        const ty = (1 - hIn) * 10 - hOut * 14;
        el.style.opacity = vis.toFixed(3);
        el.style.transform = `translate3d(0, ${ty.toFixed(1)}px, 0)`;
        el.style.pointerEvents = vis > 0.35 ? '' : 'none';
      });
    };

    const ctx = gsap.context(() => {
      const mm = gsap.matchMedia();

      mm.add('(prefers-reduced-motion: no-preference)', () => {
        renderSceneChoreography(0);

        ScrollTrigger.create({
          trigger: sectionEl,
          start: 'top top',
          end: 'bottom bottom',
          scrub: true,
          onUpdate: (self) => {
            // Finite 0..0.92 scroll range paces all 30 posters smoothly past the top optical lens rim before curtain lift
            const wallProgress = Math.min(1, self.progress / 0.92);
            helixRef.current?.setProgress(wallProgress);
            renderSceneChoreography(self.progress);
          },
        });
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
  }, [reducedMotion, webglFailed]);

  const handleOpenPrev = () => {
    setSelectedIndex((curr) =>
      curr === null ? 0 : (curr - 1 + GALLERY_ITEMS.length) % GALLERY_ITEMS.length
    );
  };

  const handleOpenNext = () => {
    setSelectedIndex((curr) => (curr === null ? 0 : (curr + 1) % GALLERY_ITEMS.length));
  };

  const activeFilterObj =
    GALLERY_PROJECTS.find((p) => p.id === activeProject) ?? GALLERY_PROJECTS[0];
  const showFallbackGrid = reducedMotion || webglFailed;

  let runningWordIdx = 0;

  return (
    <section
      ref={sectionRef}
      id="gallery"
      data-tone-section="light"
      aria-labelledby="gallery-heading"
      className={`section-anchor relative z-10 -mt-px gallery-track${showFallbackGrid ? ' gallery-track--static' : ''}`}
    >
      <h2 id="gallery-heading" className="sr-only">
        Project Poster Gallery — 30 Posters Across 6 Projects
      </h2>

      {showFallbackGrid ? (
        <div className="mx-auto max-w-[1440px] px-[var(--hero-padding-x)] py-20 md:py-28">
          <div className="mx-auto max-w-[740px] text-center">
            <p className="gallery-phrase-static">
              {PHRASE_LINES.map((line) => (
                <span key={line} className="block">
                  {line}
                </span>
              ))}
            </p>
            <p className="mt-4 text-[0.9375rem] text-[var(--f-fg2)] tabular-nums">
              06 Projects · 30 Posters
            </p>
          </div>

          <div
            role="tablist"
            aria-label="Filter gallery by project"
            className="mt-10 flex flex-wrap items-center justify-center gap-2"
          >
            {GALLERY_PROJECTS.map((proj) => {
              const isSelected = activeProject === proj.id;
              return (
                <button
                  key={proj.id}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => setActiveProject(proj.id)}
                  className={`gallery-fallback-tab${isSelected ? ' is-active' : ''}`}
                >
                  <span>{proj.label}</span>
                  <span className="tabular-nums opacity-65">{proj.count}</span>
                </button>
              );
            })}
          </div>

          <div className="gallery-fallback-grid mt-12">
            {filteredFallbackItems.map((item) => {
              const realIdx = GALLERY_ITEMS.findIndex((entry) => entry.id === item.id);
              const isPortrait = item.image.height > item.image.width;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setSelectedIndex(realIdx)}
                  className="gallery-fallback-card group text-left"
                >
                  <div className="relative aspect-[4/3] w-full overflow-hidden bg-[var(--prim-hero-stone)]">
                    <img
                      src={item.thumbSrc}
                      alt={item.image.alt}
                      width={item.image.width}
                      height={item.image.height}
                      loading="eager"
                      decoding="sync"
                      className={`h-full w-full object-cover transition-transform duration-500 ease-[var(--ease-out)] group-hover:scale-[1.022]${isPortrait ? ' object-top' : ''}`}
                    />
                  </div>
                  <div className="flex items-baseline justify-between gap-3 p-4">
                    <div className="min-w-0">
                      <p className="truncate text-[0.9375rem] font-bold tracking-[-0.02em] text-[var(--f-fg)]">
                        {item.title}
                      </p>
                      <p className="mt-0.5 truncate text-[0.8125rem] text-[var(--f-fg2)]">
                        {item.projectTitle}
                      </p>
                    </div>
                    <span className="shrink-0 text-[0.75rem] font-semibold text-[var(--f-fg3)] tabular-nums">
                      {item.indexLabel}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      ) : (
        <div className="gallery-sticky">
          {/* Layer 1 (z: 1): Curved architectural cylinder grid + Rear-arc posters */}
          <canvas
            ref={backCanvasRef}
            className="gallery-canvas gallery-canvas--back"
            aria-hidden="true"
          />

          {/* Layer 2 (z: 5): Mathematically Centered 2-Line Editorial Statement */}
          <div className="gallery-phrase-stage">
            <p ref={phraseRef} className="gallery-phrase">
              <span className="sr-only">{PORTFOLIO.gallery.phrase}</span>
              {PHRASE_LINES.map((line, lineIdx) => {
                const words = line.split(' ');
                return (
                  <span
                    key={`line-${lineIdx}`}
                    className="gallery-phrase-line"
                    aria-hidden="true"
                  >
                    {words.map((word, wIdx) => {
                      const currentIdx = runningWordIdx++;
                      return (
                        <Fragment key={`${word}-${currentIdx}`}>
                          <span className="gallery-phrase-word">{word}</span>
                          {wIdx < words.length - 1 ? '\u00A0' : null}
                        </Fragment>
                      );
                    })}
                  </span>
                );
              })}
            </p>
          </div>

          {/* Layer 3 (z: 10): Front-arc posters sweeping IN FRONT of phrase + hover/drag/click */}
          <canvas
            ref={frontCanvasRef}
            className="gallery-canvas gallery-canvas--front"
            aria-hidden="true"
          />

          {/* Layer 4 (z: 12): 5-Layer Stepped Edge Blur Bands matching 6G Studio */}
          <div className="gallery-edge-blur gallery-edge-blur--top" aria-hidden="true">
            {BLUR_SLICES.map((slice) => (
              <span
                key={`top-${slice}`}
                className={`gallery-edge-slice gallery-edge-slice--${slice}`}
              />
            ))}
          </div>
          <div className="gallery-edge-blur gallery-edge-blur--bottom" aria-hidden="true">
            {BLUR_SLICES.map((slice) => (
              <span
                key={`bot-${slice}`}
                className={`gallery-edge-slice gallery-edge-slice--${slice}`}
              />
            ))}
          </div>

          {/* Layer 5 (z: 16): Quiet 6G Studio-inspired Perimeter Metadata & Project Rail */}
          <div ref={hudLeftRef} className="gallery-hud gallery-hud--left" aria-hidden="true">
            <span className="gallery-hud-label">Selected Archive</span>
            <span className="gallery-hud-value tabular-nums">
              {activeProject === 'all'
                ? '06 Projects · 30 Posters'
                : `${activeFilterObj.label} · ${activeFilterObj.count} Posters`}
            </span>
          </div>

          <nav
            ref={hudRightRef}
            aria-label="Filter gallery by project"
            className="gallery-hud gallery-hud--right"
          >
            <span className="gallery-hud-label mb-2 block">Projects</span>
            <ul className="m-0 flex list-none flex-col items-end gap-1.5 p-0">
              {GALLERY_PROJECTS.map((proj) => {
                const isActive = activeProject === proj.id;
                return (
                  <li key={proj.id}>
                    <button
                      type="button"
                      onClick={() => setActiveProject(proj.id)}
                      aria-pressed={isActive}
                      className={`gallery-rail-btn${isActive ? ' is-active' : ''}`}
                    >
                      {isActive ? (
                        <span className="gallery-rail-marker" aria-hidden="true" />
                      ) : null}
                      <span>{proj.label}</span>
                      <span className="gallery-rail-count tabular-nums">{proj.count}</span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </nav>

          <div
            ref={hudBotLeftRef}
            className="gallery-hud gallery-hud--bottom-left"
            aria-hidden="true"
          >
            <span className="gallery-counter-num tabular-nums">
              <span ref={counterNumRef}>01</span>
              <span ref={counterTotalRef} className="opacity-45"> / 30</span>
            </span>
            <span ref={counterProjectRef} className="gallery-counter-project">
              Incident Response AI
            </span>
          </div>

          <div
            ref={hudBotRightRef}
            className="gallery-hud gallery-hud--bottom-right"
          >
            <button
              type="button"
              role="switch"
              aria-checked={zeroGravity}
              onClick={() => setZeroGravity((prev) => !prev)}
              className={`gallery-gravity-toggle${zeroGravity ? ' is-on' : ''}`}
            >
              <span className="gallery-gravity-label">Zero Gravity</span>
              <span className="gallery-gravity-track" aria-hidden="true">
                <span className="gallery-gravity-knob" />
              </span>
            </button>
          </div>

          {/* Visually hidden keyboard-only archive launcher (all 30 posters accessible) */}
          <ul className="sr-only">
            {GALLERY_ITEMS.map((item, idx) => (
              <li key={item.id}>
                <button type="button" onClick={() => setSelectedIndex(idx)}>
                  Inspect {item.projectTitle} — {item.title}: {item.eventContext}
                </button>
              </li>
            ))}
          </ul>

          {/* Desktop Borderless Obsidian Hover Pill */}
          <div ref={cursorRef} className="gallery-cursor" aria-hidden="true">
            <span
              ref={cursorProjectRef}
              className="text-[0.6875rem] font-semibold tracking-[0.04em] text-[var(--prim-ember-400)]"
            />
            <span
              ref={cursorTitleRef}
              className="max-w-[20ch] truncate text-[0.8125rem] font-semibold text-white"
            />
          </div>
        </div>
      )}

      <GalleryLightbox
        item={selectedItem}
        totalCount={GALLERY_ITEMS.length}
        onClose={() => setSelectedIndex(null)}
        onPrev={handleOpenPrev}
        onNext={handleOpenNext}
      />
    </section>
  );
}

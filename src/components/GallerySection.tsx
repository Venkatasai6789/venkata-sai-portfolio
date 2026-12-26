import { Fragment, useEffect, useLayoutEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { PORTFOLIO } from '../data/portfolio';
import type { GalleryHelixController } from '../lib/gallery-helix';

gsap.registerPlugin(ScrollTrigger);

const GALLERY_ITEMS = PORTFOLIO.gallery.items;
const PHRASE_LINES = PORTFOLIO.gallery.phraseLines;
const TOTAL_WORDS = PHRASE_LINES.reduce(
  (sum, line) => sum + line.split(' ').length,
  0
);
const BLUR_SLICES = [0, 1, 2, 3, 4] as const;

// Shared wave parameters so Intro & Outro share identical buttery physical timing
const WAVE_SPREAD = 3.8;
const WAVE_TAIL = 3.4;

/**
 * Minimal 6G Studio-inspired 3D Gallery containing strictly the 30 floating
 * curved project posters and the mathematically centered 2-line statement on a
 * pure #FAF1EA alabaster stage (zero grid lines, zero HUD chrome, zero hover or
 * click-to-expand interactions). Intro coordinates directly with entering the
 * viewport (top bottom -> top top) identically to how Outro coordinates with
 * revealing the atmospheric Footer underneath (bottom bottom -> bottom top).
 */
export function GallerySection() {
  const sectionRef = useRef<HTMLElement>(null);
  const backCanvasRef = useRef<HTMLCanvasElement>(null);
  const frontCanvasRef = useRef<HTMLCanvasElement>(null);
  const phraseRef = useRef<HTMLParagraphElement>(null);
  const helixRef = useRef<GalleryHelixController | null>(null);

  const [reducedMotion, setReducedMotion] = useState(() =>
    typeof window !== 'undefined'
      ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
      : false
  );
  const [webglFailed, setWebglFailed] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = (event: MediaQueryListEvent) => {
      setReducedMotion(event.matches);
      helixRef.current?.setReducedMotion(event.matches);
    };
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  // Initialize Three.js 30-poster cylindrical wall lazily off critical path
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
        });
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

  // Continuous 3-phase ScrollTrigger across entry (top bottom -> top top),
  // pinned showcase (top top -> bottom bottom), and Footer lift (bottom bottom -> bottom top)
  useLayoutEffect(() => {
    if (reducedMotion || webglFailed) return;
    const sectionEl = sectionRef.current;
    const phraseEl = phraseRef.current;
    if (!sectionEl || !phraseEl) return;

    let cancelled = false;
    const wordEls = Array.from(
      phraseEl.querySelectorAll<HTMLElement>('.gallery-phrase-word')
    );
    const skipBlur =
      window.matchMedia('(max-width: 767px)').matches ||
      window.matchMedia('(pointer: coarse)').matches;

    const easeInOutQuad = (t: number) =>
      t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
    const clamp01 = (v: number) => Math.max(0, Math.min(1, v));

    const wordLift = skipBlur ? 18 : 28;
    const wordBlur = 6.0;
    const phraseTravel = skipBlur ? 96 : 152;

    const renderSceneChoreography = (
      scrollP: number,
      entryRatio: number,
      pinEndRatio: number
    ) => {
      const entrySpan = Math.max(0.01, entryRatio);
      const pinSpan = Math.max(0.01, pinEndRatio - entryRatio);
      const liftSpan = Math.max(0.01, 1 - pinEndRatio);

      // Normalized sub-progress for each physical phase:
      //  - entryP: 0 -> 1 as #gallery rises from bottom of viewport to y = 0
      //  - pinP:   0 -> 1 while #gallery is pinned filling the full viewport
      //  - liftP:  0 -> 1 as #gallery lifts off the top revealing Footer below
      const entryP = clamp01(scrollP / entrySpan);
      const pinP = clamp01((scrollP - entryRatio) / pinSpan);
      const liftP = clamp01((scrollP - pinEndRatio) / liftSpan);

      // Continuous poster wall motion tuned so every poster (01..30) crosses center before Footer curtain lift fades out
      const wallStartScroll = entryRatio * 0.1;
      const wallEndScroll = Math.min(1, pinEndRatio + liftSpan * 0.14);
      const wallProgress = clamp01(
        (scrollP - wallStartScroll) / Math.max(0.01, wallEndScroll - wallStartScroll)
      );
      helixRef.current?.setProgress(wallProgress);

      // Symmetric poster atmosphere settle on entry & fade on Footer lift
      const introP = easeInOutQuad(clamp01((entryP - 0.10) / 0.85));
      const stageOutroP = easeInOutQuad(clamp01((liftP - 0.04) / 0.48));
      helixRef.current?.setAtmosphere({ intro: introP, outro: stageOutroP });

      // Symmetric mirror text wave coordinated with BOTH entering and exiting curtains:
      //  - Intro (entryP 0.62 -> pinP 0.24): emerges upward as #gallery finishes filling the screen
      //  - Hold  (pinP 0.24 -> pinP 0.72): razor-sharp dead center framed by orbiting posters
      //  - Outro (pinP 0.72 -> liftP 0.36): rises & dissolves identically as Footer uncovers below
      const enterStartScroll = entryRatio * 0.62;
      const enterEndScroll = entryRatio + pinSpan * 0.24;
      const enterProgress = clamp01(
        (scrollP - enterStartScroll) / Math.max(0.01, enterEndScroll - enterStartScroll)
      );

      const exitStartScroll = entryRatio + pinSpan * 0.72;
      const exitEndScroll = Math.min(1, pinEndRatio + liftSpan * 0.36);
      const exitProgress = clamp01(
        (scrollP - exitStartScroll) / Math.max(0.01, exitEndScroll - exitStartScroll)
      );

      const enterEased = easeInOutQuad(enterProgress);
      const exitEased = easeInOutQuad(exitProgress);

      wordEls.forEach((w, wi) => {
        // Identical 3.8-word easeInOutQuad wave physics for BOTH Intro arrival and Outro exit
        const inWordT = enterProgress * (TOTAL_WORDS + WAVE_TAIL) - wi;
        const inLocalP = easeInOutQuad(clamp01(inWordT / WAVE_SPREAD));
        const inOpacity = inLocalP;
        const inBlur = (1 - inLocalP) * wordBlur;
        const inLiftY = (1 - inLocalP) * wordLift;

        const outWordT = exitProgress * (TOTAL_WORDS + WAVE_TAIL) - wi;
        const outLocalP = easeInOutQuad(clamp01(outWordT / WAVE_SPREAD));
        const outOpacity = 1 - outLocalP;
        const outBlur = outLocalP * wordBlur;
        const outLiftY = -outLocalP * wordLift;

        w.style.opacity = (inOpacity * outOpacity).toFixed(3);
        w.style.transform = `translate3d(0, ${(inLiftY + outLiftY).toFixed(1)}px, 0)`;
        if (!skipBlur) {
          w.style.filter = `blur(${(inBlur + outBlur).toFixed(1)}px)`;
        }
      });

      // Whole phrase drifts continuously upward with mirrored intro & outro travel
      const introRiseY = (1 - enterEased) * phraseTravel;
      const holdMid = clamp01((pinP - 0.24) / 0.48);
      const holdDriftY = (0.5 - holdMid) * (skipBlur ? 10 : 16);
      const outroRiseY = -exitEased * phraseTravel;
      const phraseY = introRiseY + holdDriftY + outroRiseY;

      // Never double-fade individual words; wrapper hides strictly outside active range
      const phraseAlpha = enterProgress <= 0.001 || exitProgress >= 0.999 ? 0 : 1;
      phraseEl.style.transform = `translate3d(0, ${phraseY.toFixed(1)}px, 0)`;
      phraseEl.style.opacity = phraseAlpha.toFixed(3);
    };

    const ctx = gsap.context(() => {
      const mm = gsap.matchMedia();

      mm.add('(prefers-reduced-motion: no-preference)', () => {
        const computeRatios = () => {
          const totalH = Math.max(1, sectionEl.offsetHeight);
          const vh = Math.max(1, window.innerHeight);
          const fullSpan = Math.max(1, totalH + vh);
          return {
            entryRatio: Math.max(0.05, Math.min(0.45, vh / fullSpan)),
            pinEndRatio: Math.max(0.55, Math.min(0.95, totalH / fullSpan)),
          };
        };

        const initRatios = computeRatios();
        renderSceneChoreography(0, initRatios.entryRatio, initRatios.pinEndRatio);

        ScrollTrigger.create({
          trigger: sectionEl,
          start: 'top bottom',
          end: 'bottom top',
          scrub: true,
          onUpdate: (self) => {
            const { entryRatio, pinEndRatio } = computeRatios();
            renderSceneChoreography(self.progress, entryRatio, pinEndRatio);
          },
          onRefresh: (self) => {
            const { entryRatio, pinEndRatio } = computeRatios();
            renderSceneChoreography(self.progress, entryRatio, pinEndRatio);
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
        Project Poster Gallery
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
          </div>

          <div className="gallery-fallback-grid mt-12">
            {GALLERY_ITEMS.map((item) => {
              const isPortrait = item.image.height > item.image.width;
              return (
                <figure key={item.id} className="gallery-fallback-card m-0">
                  <div className="relative aspect-[4/3] w-full overflow-hidden bg-[var(--prim-hero-stone)]">
                    <img
                      src={item.thumbSrc}
                      alt={item.image.alt}
                      width={item.image.width}
                      height={item.image.height}
                      loading="eager"
                      decoding="sync"
                      className={`h-full w-full object-cover${isPortrait ? ' object-top' : ''}`}
                    />
                  </div>
                </figure>
              );
            })}
          </div>
        </div>
      ) : (
        <div className="gallery-sticky">
          {/* Layer 1 (z: 1): Rear-arc posters sweeping BEHIND phrase (non-interactive, no grid) */}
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

          {/* Layer 3 (z: 10): Front-arc posters sweeping IN FRONT of phrase (non-interactive) */}
          <canvas
            ref={frontCanvasRef}
            className="gallery-canvas gallery-canvas--front"
            aria-hidden="true"
          />

          {/* Layer 4 (z: 12): 5-Layer Stepped Edge Blur Bands */}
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
        </div>
      )}
    </section>
  );
}

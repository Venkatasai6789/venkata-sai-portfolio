import { Fragment, useEffect, useLayoutEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { PORTFOLIO, type GalleryItem } from '../data/portfolio';
import type { GalleryHelixController } from '../lib/gallery-helix';
import { GalleryLightbox } from './GalleryLightbox';

gsap.registerPlugin(ScrollTrigger);

const GALLERY_ITEMS = PORTFOLIO.gallery.items;
const PHRASE_WORDS = PORTFOLIO.gallery.phrase.split(' ');
const BLUR_SLICES = [0, 1, 2, 3, 4] as const;

/**
 * Minimal, finite 6G Studio-inspired 3D cylindrical Gallery section.
 * Cards orbit 360° behind and in front of a crisp 2-line centered phrase,
 * emerge bottom-to-top through optical RGB lens stretch + stepped CSS edge blur,
 * and exit completely upward before the section lifts like a curtain over Footer.
 */
export function GallerySection() {
  const sectionRef = useRef<HTMLElement>(null);
  const backCanvasRef = useRef<HTMLCanvasElement>(null);
  const frontCanvasRef = useRef<HTMLCanvasElement>(null);
  const phraseRef = useRef<HTMLParagraphElement>(null);
  const cursorRef = useRef<HTMLDivElement>(null);
  const cursorTitleRef = useRef<HTMLSpanElement>(null);
  const helixRef = useRef<GalleryHelixController | null>(null);

  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const [reducedMotion, setReducedMotion] = useState(() =>
    typeof window !== 'undefined'
      ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
      : false
  );
  const [webglFailed, setWebglFailed] = useState(false);

  const selectedItem: GalleryItem | null =
    selectedIndex !== null ? (GALLERY_ITEMS[selectedIndex] ?? null) : null;

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = (event: MediaQueryListEvent) => {
      setReducedMotion(event.matches);
      helixRef.current?.setReducedMotion(event.matches);
    };
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  // Initialize dual-layer Three.js 3D helix lazily off critical path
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
            const titleEl = cursorTitleRef.current;
            if (!cursorEl) return;
            if (!item) {
              cursorEl.classList.remove('is-active');
              return;
            }
            if (titleEl) {
              titleEl.textContent = item.title;
            }
            cursorEl.style.transform = `translate3d(${clientX.toFixed(1)}px, ${clientY.toFixed(1)}px, 0)`;
            cursorEl.classList.add('is-active');
          },
          onCardClick: (item) => {
            const idx = GALLERY_ITEMS.findIndex((entry) => entry.id === item.id);
            if (idx >= 0) {
              setSelectedIndex(idx);
            }
          },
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

  // GSAP ScrollTrigger driving finite 360° helix + Luke Baffait word-blur phrase reveal
  useLayoutEffect(() => {
    if (reducedMotion || webglFailed) return;
    const sectionEl = sectionRef.current;
    const phraseEl = phraseRef.current;
    if (!sectionEl || !phraseEl) return;

    let cancelled = false;
    const wordEls = Array.from(phraseEl.querySelectorAll<HTMLElement>('.gallery-phrase-word'));
    const skipWordBlur =
      window.matchMedia('(max-width: 767px)').matches ||
      window.matchMedia('(pointer: coarse)').matches;

    const renderPhraseAtProgress = (progress: number) => {
      // Envelope + vertical parallax drift modeled on lukebaffait.fr circle-gallery.js
      const globalP = Math.min(1, Math.max(0, (progress - 0.02) / 0.86));
      const travelY = skipWordBlur ? 44 : 72;
      const yOffset = travelY * (0.5 - globalP);
      phraseEl.style.transform = `translate3d(0, ${yOffset.toFixed(1)}px, 0)`;

      const revealEnd = 0.44;
      wordEls.forEach((w, wi) => {
        if (globalP < revealEnd) {
          const revealP = globalP / revealEnd;
          const wordT = revealP * (wordEls.length + 4) - wi;
          const wP = Math.max(0, Math.min(1, wordT / 3));
          w.style.opacity = wP.toFixed(3);
          if (!skipWordBlur) {
            w.style.filter = `blur(${(8 * (1 - wP)).toFixed(1)}px)`;
          }
        } else {
          w.style.opacity = '1';
          if (!skipWordBlur) {
            w.style.filter = 'blur(0px)';
          }
        }
      });

      let phraseAlpha = 1;
      if (progress < 0.04) {
        phraseAlpha = Math.max(0.15, progress / 0.04);
      }
      phraseEl.style.opacity = phraseAlpha.toFixed(3);
    };

    const ctx = gsap.context(() => {
      const mm = gsap.matchMedia();

      mm.add('(prefers-reduced-motion: no-preference)', () => {
        renderPhraseAtProgress(0);

        ScrollTrigger.create({
          trigger: sectionEl,
          start: 'top top',
          end: 'bottom bottom',
          scrub: true,
          onUpdate: (self) => {
            // Finite 0..0.86 helix range so all 14 cards rise cleanly past top edge before curtain lift
            const helixProgress = Math.min(1, self.progress / 0.86);
            helixRef.current?.setProgress(helixProgress);
            renderPhraseAtProgress(self.progress);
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

  const showFallbackGrid = reducedMotion || webglFailed;

  return (
    <section
      ref={sectionRef}
      id="gallery"
      data-tone-section="light"
      aria-labelledby="gallery-heading"
      className={`section-anchor relative z-10 -mt-px gallery-track${showFallbackGrid ? ' gallery-track--static' : ''}`}
    >

      <h2 id="gallery-heading" className="sr-only">
        Event &amp; Project Archive Gallery
      </h2>

      {showFallbackGrid ? (
        <div className="mx-auto max-w-[1440px] px-[var(--hero-padding-x)] py-20 md:py-28">
          <p className="mx-auto max-w-[680px] text-center text-[clamp(1.625rem,3vw,2.65rem)] font-semibold leading-[1.22] tracking-[-0.03em] text-[var(--f-fg)] text-balance">
            {PORTFOLIO.gallery.phrase}
          </p>

          <div className="gallery-fallback-grid mt-14">
            {GALLERY_ITEMS.map((item, idx) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setSelectedIndex(idx)}
                className="gallery-fallback-card group text-left"
              >
                <div className="relative aspect-[16/10] w-full overflow-hidden bg-[var(--prim-hero-stone)]">
                  <img
                    src={item.image.src}
                    alt={item.image.alt}
                    width={item.image.width}
                    height={item.image.height}
                    loading="eager"
                    decoding="sync"
                    className="h-full w-full object-cover transition-transform duration-500 ease-[var(--ease-out)] group-hover:scale-[1.022]"
                  />
                </div>
                <div className="p-4">
                  <p className="text-[1.05rem] font-bold tracking-[-0.02em] text-[var(--f-fg)]">
                    {item.title}
                  </p>
                  <p className="mt-1 text-[0.84375rem] leading-snug text-[var(--f-fg2)]">
                    {item.eventContext}
                  </p>
                </div>
              </button>
            ))}
          </div>
        </div>
      ) : (
        <div className="gallery-sticky">
          {/* Layer 1 (z: 1): Rear-arc WebGL cards passing BEHIND the 2-line centered phrase */}
          <canvas
            ref={backCanvasRef}
            className="gallery-canvas gallery-canvas--back"
            aria-hidden="true"
          />

          {/* Layer 2 (z: 5): Minimal 2-Line Centered Phrase (Luke Baffait word-blur reveal) */}
          <div className="gallery-phrase-stage">
            <p ref={phraseRef} className="gallery-phrase">
              <span className="sr-only">{PORTFOLIO.gallery.phrase}</span>
              <span aria-hidden="true">
                {PHRASE_WORDS.map((word, index) => (
                  <Fragment key={`${word}-${index}`}>
                    <span className="gallery-phrase-word">{word}</span>
                    {index < PHRASE_WORDS.length - 1 ? ' ' : null}
                  </Fragment>
                ))}
              </span>
            </p>
          </div>

          {/* Layer 3 (z: 10): Front-arc WebGL cards sweeping IN FRONT of the centered phrase + raycast */}
          <canvas
            ref={frontCanvasRef}
            className="gallery-canvas gallery-canvas--front"
            aria-hidden="true"
          />

          {/* Layer 4 (z: 12): 5-Layer Stepped Edge Blur Bands matching 6G Studio .edge-blur */}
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

          {/* Visually hidden keyboard-only archive launcher (zero visual clutter) */}
          <ul className="sr-only">
            {GALLERY_ITEMS.map((item, idx) => (
              <li key={item.id}>
                <button type="button" onClick={() => setSelectedIndex(idx)}>
                  Inspect {item.title}: {item.eventContext}
                </button>
              </li>
            ))}
          </ul>

          {/* Desktop Glassmorphism Hover Pill */}
          <div ref={cursorRef} className="gallery-cursor" aria-hidden="true">
            <span className="text-[0.6875rem] font-semibold uppercase tracking-[0.12em] text-[var(--prim-ember-400)]">
              Inspect
            </span>
            <span
              ref={cursorTitleRef}
              className="max-w-[18ch] truncate text-[0.8125rem] font-semibold text-white"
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

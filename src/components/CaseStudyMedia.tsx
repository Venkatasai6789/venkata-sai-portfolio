import { Fragment, type ReactNode, useLayoutEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import type { ProjectScreenshot } from '../data/portfolio';

gsap.registerPlugin(ScrollTrigger);

interface RevealBlockProps {
  children: ReactNode;
  delay?: number;
  yOffset?: number;
  eager?: boolean;
  className?: string;
}

/**
 * GSAP ScrollTrigger one-shot reveal matching Ulrych's calm upward settle
 * without leaving content hidden under reduced motion.
 */
export function RevealBlock({
  children,
  delay = 0,
  yOffset = 26,
  eager = false,
  className = '',
}: RevealBlockProps) {
  const ref = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el || eager) return;

    let cancelled = false;

    const ctx = gsap.context(() => {
      const mm = gsap.matchMedia();

      mm.add('(prefers-reduced-motion: no-preference)', () => {
        gsap.from(el, {
          y: yOffset,
          opacity: 0,
          duration: 0.72,
          delay,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: el,
            start: 'top 88%',
            once: true,
          },
        });
      });
    }, ref);

    document.fonts?.ready.then(() => {
      if (!cancelled) {
        ScrollTrigger.refresh();
      }
    });

    return () => {
      cancelled = true;
      ctx.revert();
    };
  }, [delay, eager, yOffset]);

  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
}

interface ScrubbedOverviewStatementProps {
  text: string;
  className?: string;
}

/**
 * GSAP ScrollTrigger word-by-word opacity & micro-lift revelation for the
 * Oxnod lead bold overview statement, echoing AboutSection's scrubbed pacing.
 */
export function ScrubbedOverviewStatement({
  text,
  className = '',
}: ScrubbedOverviewStatementProps) {
  const containerRef = useRef<HTMLParagraphElement>(null);
  const words = text.split(' ');

  useLayoutEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    let cancelled = false;

    const ctx = gsap.context(() => {
      const mm = gsap.matchMedia();

      mm.add('(min-width: 768px) and (prefers-reduced-motion: no-preference)', () => {
        const wordEls = gsap.utils.toArray<HTMLElement>('.cs-word-reveal', el);
        if (wordEls.length === 0) return;

        gsap.from(wordEls, {
          opacity: 0.18,
          y: 10,
          duration: 1,
          stagger: { each: 0.42 },
          ease: 'none',
          clearProps: 'transform',
          scrollTrigger: {
            trigger: el,
            start: 'top 90%',
            end: 'bottom 62%',
            scrub: 0.9,
          },
        });
      });

      mm.add('(max-width: 767px) and (prefers-reduced-motion: no-preference)', () => {
        gsap.from(el, {
          y: 16,
          opacity: 0.25,
          duration: 0.9,
          ease: 'power2.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: el,
            start: 'top 90%',
            once: true,
          },
        });
      });
    }, containerRef);

    document.fonts?.ready.then(() => {
      if (!cancelled) {
        ScrollTrigger.refresh();
      }
    });

    return () => {
      cancelled = true;
      ctx.revert();
    };
  }, [text]);

  return (
    <p ref={containerRef} className={className}>
      <span className="sr-only">{text}</span>
      <span aria-hidden="true">
        {words.map((word, index) => (
          <Fragment key={`${word}-${index}`}>
            <span className="cs-word-reveal inline-block">{word}</span>
            {index < words.length - 1 ? ' ' : null}
          </Fragment>
        ))}
      </span>
    </p>
  );
}

export interface ProseBlockItem {
  heading: string;
  paragraphs?: string[];
  bullets?: string[];
  stack?: string[];
}

interface AnimatedProseGroupProps {
  items: ProseBlockItem[];
  stackLabel?: string;
  className?: string;
}

/**
 * GSAP ScrollTrigger prose group animating clipped headings, body paragraphs,
 * deliverables bullets, and technology stack tags independently per subsection.
 */
export function AnimatedProseGroup({
  items,
  stackLabel,
  className = '',
}: AnimatedProseGroupProps) {
  const groupRef = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const root = groupRef.current;
    if (!root) return;

    let cancelled = false;

    const ctx = gsap.context(() => {
      const mm = gsap.matchMedia();

      mm.add('(prefers-reduced-motion: no-preference)', () => {
        const sections = gsap.utils.toArray<HTMLElement>('[data-cs-subsection]', root);

        sections.forEach((sec) => {
          const heading = sec.querySelector<HTMLElement>('[data-cs-heading]');
          const paragraphs = gsap.utils.toArray<HTMLElement>('[data-cs-p]', sec);
          const bullets = gsap.utils.toArray<HTMLElement>('[data-cs-bullet]', sec);
          const tags = gsap.utils.toArray<HTMLElement>('[data-cs-tag]', sec);

          const tl = gsap.timeline({
            scrollTrigger: {
              trigger: sec,
              start: 'top 86%',
              once: true,
            },
          });

          if (heading) {
            tl.from(
              heading,
              {
                yPercent: 108,
                opacity: 0,
                duration: 0.72,
                ease: 'power4.out',
                clearProps: 'transform,opacity',
              },
              0
            );
          }

          if (paragraphs.length > 0) {
            tl.from(
              paragraphs,
              {
                y: 24,
                opacity: 0,
                duration: 0.6,
                stagger: 0.08,
                ease: 'power3.out',
                clearProps: 'transform,opacity',
              },
              0.1
            );
          }

          if (bullets.length > 0) {
            tl.from(
              bullets,
              {
                y: 16,
                opacity: 0,
                duration: 0.5,
                stagger: 0.05,
                ease: 'power3.out',
                clearProps: 'transform,opacity',
              },
              0.22
            );
          }

          if (tags.length > 0) {
            tl.from(
              tags,
              {
                y: 12,
                opacity: 0,
                duration: 0.45,
                stagger: 0.035,
                ease: 'power3.out',
                clearProps: 'transform,opacity',
              },
              0.34
            );
          }
        });

        // Subtle continuous vertical scroll drift across the narrative column (counter-plane to image grids)
        if (window.matchMedia('(min-width: 768px)').matches) {
          gsap.fromTo(
            root,
            { y: 18 },
            {
              y: -18,
              ease: 'none',
              scrollTrigger: {
                trigger: root,
                start: 'top bottom',
                end: 'bottom top',
                scrub: 0.65,
              },
            }
          );
        }
      });
    }, groupRef);

    document.fonts?.ready.then(() => {
      if (!cancelled) {
        ScrollTrigger.refresh();
      }
    });

    return () => {
      cancelled = true;
      ctx.revert();
    };
  }, [items]);

  return (
    <div ref={groupRef} className={`cs-prose ${className}`.trim()}>
      {items.map((item) => (
        <div key={item.heading} data-cs-subsection className="cs-subsection">
          <div className="overflow-hidden">
            <h2 data-cs-heading>{item.heading}</h2>
          </div>

          {item.paragraphs?.map((paragraph) => (
            <p key={paragraph} data-cs-p>
              {paragraph}
            </p>
          ))}

          {item.bullets && item.bullets.length > 0 && (
            <ul className="cs-deliverables">
              {item.bullets.map((bullet) => (
                <li key={bullet} data-cs-bullet>
                  <span
                    aria-hidden="true"
                    className="mt-[0.68rem] h-1.5 w-1.5 shrink-0 rounded-[1px] bg-[var(--prim-hero-vermilion)]"
                  />
                  <span>{bullet}</span>
                </li>
              ))}
            </ul>
          )}

          {item.stack && item.stack.length > 0 && (
            <ul className="wkc-tags mt-6" aria-label={stackLabel}>
              {item.stack.map((tech) => (
                <li key={tech} data-cs-tag>
                  {tech}
                </li>
              ))}
            </ul>
          )}
        </div>
      ))}
    </div>
  );
}

interface CaseStudyStageFigureProps {
  shot: ProjectScreenshot;
  variant: 'hero' | 'pair' | 'wide';
  tone?: 'odd' | 'even';
  eager?: boolean;
  delay?: number;
  parallaxStrength?: number;
  className?: string;
}

/**
 * Borderless edge-to-edge media showcase with strictly isolated single-concern layers:
 * 1. containerRef -> one-shot GSAP upward settle (y + opacity only, never scale)
 * 2. figureDriftRef -> subtle continuous ScrollTrigger vertical drift
 * 3. img.cs-hover-zoom -> decoupled CSS GPU hover scale (1 -> 1.018) matching Let's Talk card polish
 */
export function CaseStudyStageFigure({
  shot,
  variant,
  eager = false,
  delay = 0,
  parallaxStrength = 1,
  className = '',
}: CaseStudyStageFigureProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const figureDriftRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);

  const isPortrait = shot.height > shot.width;
  const isHardwarePhoto = shot.src.includes('hardware');

  useLayoutEffect(() => {
    const containerEl = containerRef.current;
    const figureDriftEl = figureDriftRef.current;
    if (!containerEl) return;

    let cancelled = false;

    const ctx = gsap.context(() => {
      const mm = gsap.matchMedia();

      mm.add('(prefers-reduced-motion: no-preference)', () => {
        if (!eager) {
          gsap.from(containerEl, {
            y: 22,
            opacity: 0,
            duration: 0.62,
            delay,
            ease: 'power3.out',
            clearProps: 'transform,opacity',
            scrollTrigger: {
              trigger: containerEl,
              start: 'top 90%',
              once: true,
            },
          });
        }

        if (!figureDriftEl) return;

        // Skip continuous scrubbed image drift on mobile viewports for locked 60fps scrolling
        if (!window.matchMedia('(min-width: 768px)').matches) return;

        const baseTravel = isHardwarePhoto
          ? 24
          : variant === 'hero' || variant === 'wide'
            ? 18
            : 14;
        const travel = Math.round(baseTravel * parallaxStrength);

        gsap.fromTo(
          figureDriftEl,
          { y: travel },
          {
            y: -travel,
            ease: 'none',
            scrollTrigger: {
              trigger: containerEl,
              start: 'top bottom',
              end: 'bottom top',
              scrub: 0.6,
            },
          }
        );
      });
    }, containerRef);

    document.fonts?.ready.then(() => {
      if (!cancelled) {
        ScrollTrigger.refresh();
      }
    });

    return () => {
      cancelled = true;
      ctx.revert();
    };
  }, [delay, eager, isHardwarePhoto, parallaxStrength, shot.src, variant]);

  const ratio = `${shot.width} / ${shot.height}`;

  return (
    <div ref={containerRef} className={className}>
      <div ref={figureDriftRef} className="md:will-change-transform">
        <figure className="m-0">
          <div
            ref={stageRef}
            style={{ aspectRatio: isHardwarePhoto && variant !== 'pair' ? '16 / 9' : ratio }}
            className={`cs-stage relative w-full overflow-hidden ${
              isPortrait && variant !== 'pair' ? 'mx-auto max-w-[540px]' : ''
            }`}
          >
            <img
              src={shot.src}
              alt={shot.alt}
              width={shot.width}
              height={shot.height}
              loading="eager"
              decoding={eager ? 'sync' : 'async'}
              className={`cs-hover-zoom h-full w-full select-none object-cover ${
                isPortrait ? 'object-top' : 'object-center'
              }`}
            />
          </div>

          {shot.caption && (
            <figcaption className="mt-3.5 px-0.5 text-[0.9375rem] leading-snug text-[var(--f-fg2)] md:text-[1rem]">
              {shot.caption}
            </figcaption>
          )}
        </figure>
      </div>
    </div>
  );
}

interface CaseStudyMobileTrioHeroProps {
  shots: readonly ProjectScreenshot[];
  eager?: boolean;
}

/**
 * Flush 3-column mobile showcase used on portrait-trio projects (MARGAURA) so all
 * three portrait screens align edge-to-edge inside a clean landscape stage without outer frames.
 */
export function CaseStudyMobileTrioHero({ shots, eager = true }: CaseStudyMobileTrioHeroProps) {
  const stageRef = useRef<HTMLDivElement>(null);
  const trio = shots.slice(0, 3);

  return (
    <figure className="m-0">
      <div
        ref={stageRef}
        className="cs-stage grid aspect-[4/3] w-full grid-cols-3 gap-[2px] overflow-hidden bg-[var(--f-bg)] md:aspect-[16/10]"
      >
        {trio.map((shot) => (
          <div key={shot.src} className="relative h-full w-full overflow-hidden">
            <img
              src={shot.src}
              alt={shot.alt}
              width={shot.width}
              height={shot.height}
              loading="eager"
              decoding={eager ? 'sync' : 'async'}
              className="cs-hover-zoom h-full w-full select-none object-cover object-top"
            />
          </div>
        ))}
      </div>
      {trio[0]?.caption && (
        <figcaption className="mt-3.5 px-0.5 text-[0.9375rem] leading-snug text-[var(--f-fg2)] md:text-[1rem]">
          Multi-modal safety routes, intercity hazard corridors, and semantic haptic diagnostics
        </figcaption>
      )}
    </figure>
  );
}

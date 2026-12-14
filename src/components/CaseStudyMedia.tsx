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

      mm.add('(prefers-reduced-motion: no-preference)', () => {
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
}

/**
 * Dual-plane Obsidian/Ember media stage with GSAP ScrollTrigger reveal and
 * counter-drifting backdrop + floating foreground parallax. Uncrops desktop &
 * 9:19 portrait captures inside generous stage padding while bleeding hardware
 * photography cleanly edge-to-edge.
 */
export function CaseStudyStageFigure({
  shot,
  variant,
  tone = 'odd',
  eager = false,
  delay = 0,
  parallaxStrength = 1,
}: CaseStudyStageFigureProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const figureDriftRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const backdropRef = useRef<HTMLDivElement>(null);
  const parallaxRef = useRef<HTMLDivElement>(null);

  const isPortrait = shot.height > shot.width;
  const isHardwarePhoto = shot.src.includes('hardware');
  const isFramelessMockup = Boolean(shot.frameless);
  const isThreeTwo = !isPortrait && shot.width / shot.height < 1.55;

  useLayoutEffect(() => {
    const containerEl = containerRef.current;
    const figureDriftEl = figureDriftRef.current;
    const stageEl = stageRef.current;
    const backdropEl = backdropRef.current;
    const targetEl = parallaxRef.current;
    if (!containerEl || !stageEl || !targetEl) return;

    let cancelled = false;

    const ctx = gsap.context(() => {
      const mm = gsap.matchMedia();

      mm.add('(prefers-reduced-motion: no-preference)', () => {
        // 1. Mapwhizz-calibrated entrance reveal (y: 24 -> 0, opacity: 0 -> 1, 0.65s ease-out) + gentle scale settle
        if (!eager) {
          gsap.from(containerEl, {
            y: 24,
            opacity: 0,
            duration: 0.65,
            delay,
            ease: 'power3.out',
            clearProps: 'transform,opacity',
            scrollTrigger: {
              trigger: containerEl,
              start: 'top 90%',
              once: true,
            },
          });

          gsap.from(targetEl, {
            scale: 1.045,
            duration: 0.9,
            delay,
            ease: 'power3.out',
            clearProps: 'scale',
            scrollTrigger: {
              trigger: containerEl,
              start: 'top 90%',
              once: true,
            },
          });
        }

        const isDesktop = window.matchMedia('(min-width: 768px)').matches;

        // 2. Mapwhizz continuous ScrollTrigger scrub parallax (hero ~50px / body ~32px on desktop, ~0.15x on mobile)
        if (isFramelessMockup) {
          const outerTravel = Math.round(
            (variant === 'hero' || variant === 'wide' ? (isDesktop ? 28 : 5) : isDesktop ? 22 : 4) *
              parallaxStrength
          );
          const isContain = shot.fit === 'contain';
          const innerTravel = isContain
            ? 0
            : isDesktop
              ? variant === 'hero' || variant === 'wide'
                ? 10
                : 7
              : 2;

          if (figureDriftEl) {
            gsap.fromTo(
              figureDriftEl,
              { y: outerTravel },
              {
                y: -outerTravel,
                ease: 'none',
                scrollTrigger: {
                  trigger: containerEl,
                  start: 'top bottom',
                  end: 'bottom top',
                  scrub: 0.55,
                },
              }
            );
          }

          if (innerTravel > 0) {
            gsap.fromTo(
              targetEl,
              { y: -innerTravel },
              {
                y: innerTravel,
                ease: 'none',
                scrollTrigger: {
                  trigger: stageEl,
                  start: 'top bottom',
                  end: 'bottom top',
                  scrub: 0.55,
                },
              }
            );
          }
          return;
        }

        const baseTravel = isHardwarePhoto
          ? isDesktop
            ? 42
            : 14
          : variant === 'hero' || variant === 'wide'
            ? isDesktop
              ? 34
              : 12
            : isDesktop
              ? 28
              : 10;
        const travel = Math.round(baseTravel * parallaxStrength);

        const scrollTl = gsap.timeline({
          scrollTrigger: {
            trigger: stageEl,
            start: 'top bottom',
            end: 'bottom top',
            scrub: 0.65,
          },
        });

        if (backdropEl) {
          scrollTl.fromTo(
            backdropEl,
            { y: -Math.round(travel * 0.65), scale: 1.05 },
            { y: Math.round(travel * 0.65), scale: 0.98, ease: 'none' },
            0
          );
        }

        if (isHardwarePhoto) {
          scrollTl.fromTo(
            targetEl,
            { y: -travel, scale: 1.04 },
            { y: travel, scale: 1.0, ease: 'none' },
            0
          );
        } else {
          scrollTl.fromTo(
            targetEl,
            { y: travel },
            { y: -travel, ease: 'none' },
            0
          );
        }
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
  }, [delay, eager, isFramelessMockup, isHardwarePhoto, parallaxStrength, shot.src, variant]);

  if (isFramelessMockup) {
    const isContain = shot.fit === 'contain';
    return (
      <div ref={containerRef}>
        <div ref={figureDriftRef} className="will-change-transform">
          <figure className="m-0">
            <div
              ref={stageRef}
              className="cs-stage group relative aspect-[4/3] w-full overflow-hidden rounded-[var(--radius-md)] bg-[#04090c]"
              style={{
                boxShadow: 'var(--project-card-shadow)',
                ...(shot.stageBackground ? { background: shot.stageBackground } : undefined),
              }}
            >
              <div
                ref={parallaxRef}
                className={`${isContain ? 'h-full' : '-mt-[1.4%] h-[102.8%]'} w-full will-change-transform`}
              >
                <img
                  src={shot.src}
                  alt={shot.alt}
                  width={shot.width}
                  height={shot.height}
                  loading={eager ? 'eager' : 'lazy'}
                  decoding={eager ? 'sync' : 'async'}
                  className={`h-full w-full select-none ${
                    isContain ? 'object-contain' : 'object-cover'
                  } object-center transition-transform duration-700 ease-[var(--ease-out)] group-hover:scale-[1.02]`}
                />
              </div>
            </div>

            {shot.caption && (
              <figcaption className="mt-3.5 px-0.5 text-[0.9375rem] leading-snug text-[var(--project-ink-muted)] md:text-[1rem]">
                {shot.caption}
              </figcaption>
            )}
          </figure>
        </div>
      </div>
    );
  }

  const stageBg = tone === 'even' ? 'var(--project-stage-bg-even)' : 'var(--project-stage-bg-odd)';

  return (
    <div ref={containerRef}>
      <figure className="m-0">
        <div
          ref={stageRef}
          className={`cs-stage group relative overflow-hidden rounded-[var(--radius-md)] ${
            variant === 'hero' || variant === 'wide'
              ? isHardwarePhoto
                ? 'aspect-[4/3] md:aspect-[16/9]'
                : 'px-4 py-8 sm:px-8 sm:py-12 md:px-12 md:py-14'
              : 'px-4 py-7 sm:px-6 sm:py-10 md:px-8 md:py-11'
          }`}
          style={{
            backgroundColor: 'var(--project-stage-base)',
            boxShadow: 'var(--project-card-shadow)',
          }}
        >
          {/* Plane 1: Counter-drifting Ember Radial Glow */}
          <div
            ref={backdropRef}
            aria-hidden="true"
            className="pointer-events-none absolute -inset-[16%] will-change-transform"
            style={{ backgroundImage: stageBg }}
          />

          {/* Plane 2: Floating Media Surface */}
          {isHardwarePhoto ? (
            <div ref={parallaxRef} className="relative -mt-[8%] h-[116%] w-full will-change-transform">
              <img
                src={shot.src}
                alt={shot.alt}
                width={shot.width}
                height={shot.height}
                loading={eager ? 'eager' : 'lazy'}
                decoding={eager ? 'sync' : 'async'}
                className="h-full w-full select-none object-cover object-center transition-transform duration-700 ease-[var(--ease-out)] group-hover:scale-[1.02]"
              />
            </div>
          ) : isPortrait ? (
            <div className="relative flex w-full items-center justify-center py-2 sm:py-3">
              <div
                ref={parallaxRef}
                className={`relative aspect-[9/19] overflow-hidden rounded-[var(--radius-md)] bg-[#0a0402] shadow-[0_28px_60px_rgba(10,4,2,0.9)] will-change-transform ${
                  variant === 'hero' || variant === 'wide'
                    ? 'w-[min(270px,68%)] sm:w-[min(305px,44%)]'
                    : 'w-[min(248px,74%)] sm:w-[min(265px,62%)]'
                }`}
              >
                <img
                  src={shot.src}
                  alt={shot.alt}
                  width={shot.width}
                  height={shot.height}
                  loading={eager ? 'eager' : 'lazy'}
                  decoding={eager ? 'sync' : 'async'}
                  className="h-full w-full select-none object-cover object-top"
                />
              </div>
            </div>
          ) : (
            <div ref={parallaxRef} className="relative w-full will-change-transform">
              <div
                className={`mx-auto w-full overflow-hidden rounded-[var(--radius-xs)] bg-[#0a0402] shadow-[0_28px_64px_-12px_rgba(10,4,2,0.9)] transition-transform duration-700 ease-[var(--ease-out)] group-hover:scale-[1.01] ${
                  isThreeTwo ? 'aspect-[3/2]' : 'aspect-[16/10]'
                }`}
              >
                <img
                  src={shot.src}
                  alt={shot.alt}
                  width={shot.width}
                  height={shot.height}
                  loading={eager ? 'eager' : 'lazy'}
                  decoding={eager ? 'sync' : 'async'}
                  className="h-full w-full select-none object-contain object-center"
                />
              </div>
            </div>
          )}
        </div>

        {shot.caption && (
          <figcaption className="mt-3.5 px-0.5 text-[0.9375rem] leading-snug text-[var(--project-ink-muted)] md:text-[1rem]">
            {shot.caption}
          </figcaption>
        )}
      </figure>
    </div>
  );
}

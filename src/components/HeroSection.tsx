import { useEffect, useLayoutEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { PORTFOLIO } from '../data/portfolio';
import { initWavyHero } from '../lib/wavy-hero.js';
import { HeroHeader } from './HeroHeader';
import { LetsTalkActionButton, LetsTalkCard } from './LetsTalkCard';

gsap.registerPlugin(ScrollTrigger);

const DEPTH_WORDMARK_CHARS = Array.from(PORTFOLIO.depthWordmark);

export function HeroSection() {
  const heroRef = useRef<HTMLElement>(null);
  const depthScrollRef = useRef<HTMLDivElement>(null);
  const depthPointerRef = useRef<HTMLDivElement>(null);
  const portraitScrollRef = useRef<HTMLDivElement>(null);
  const portraitPointerRef = useRef<HTMLDivElement>(null);
  const portraitImgRef = useRef<HTMLImageElement>(null);
  const roleScrollRef = useRef<HTMLDivElement>(null);
  const cardScrollRef = useRef<HTMLDivElement>(null);
  const cardPointerRef = useRef<HTMLDivElement>(null);
  const bottomScrollRef = useRef<HTMLDivElement>(null);
  const heroBgRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = heroRef.current;
    if (!el) return;

    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    const hero = initWavyHero({
      container: el,
      imageSrc: '/assets/Cinematic_Red-Orange_Glow_Gradient.png',
      videoFallbackSrc: '/assets/Cinematic_Red-Orange_Glow_Wavy.mp4',
      mouseDrift: !motionQuery.matches,
      mouseStrength: 0.85,
      mouseMomentum: 0.06,
      loopDuration: 12.0,
      radius: 0.22,
    });

    const handleMotionChange = (event: MediaQueryListEvent) => {
      hero.setMouseDrift(!event.matches);
    };

    motionQuery.addEventListener('change', handleMotionChange);

    return () => {
      motionQuery.removeEventListener('change', handleMotionChange);
      hero.destroy();
    };
  }, []);

  useLayoutEffect(() => {
    const el = heroRef.current;
    if (!el) return;

    const ctx = gsap.context(() => {
      const mm = gsap.matchMedia();

      mm.add('(prefers-reduced-motion: no-preference)', () => {
        // 1. Entry choreography: depth character mask reveal + portrait parallax rise + hero UI presence
        const introTl = gsap.timeline({ defaults: { ease: 'power3.out' } });

        introTl
          .from(
            '.hero-depth-char',
            {
              yPercent: 112,
              opacity: 0,
              duration: 0.95,
              stagger: 0.045,
              ease: 'power4.out',
              clearProps: 'transform,opacity',
            },
            0.04
          )
          .from(
            portraitImgRef.current,
            {
              y: 38,
              scale: 1.035,
              opacity: 0,
              duration: 1.05,
              ease: 'power3.out',
              clearProps: 'transform,opacity',
            },
            0.1
          )
          .from(
            '[data-hero-header]',
            {
              y: -14,
              opacity: 0,
              duration: 0.65,
              clearProps: 'transform,opacity',
            },
            0.1
          )
          .from(
            '[data-hero-rule]',
            {
              scaleX: 0,
              transformOrigin: 'left center',
              duration: 0.55,
              clearProps: 'transform',
            },
            0.24
          )
          .from(
            '[data-hero-line]',
            {
              yPercent: 108,
              opacity: 0,
              duration: 0.72,
              stagger: 0.06,
              clearProps: 'transform,opacity',
            },
            0.28
          )
          .from(
            '[data-hero-card]',
            {
              y: 28,
              scale: 0.97,
              opacity: 0,
              duration: 0.78,
              clearProps: 'transform,opacity',
            },
            0.34
          )
          .from(
            '[data-hero-bottom]',
            {
              y: 22,
              opacity: 0,
              duration: 0.72,
              stagger: 0.08,
              clearProps: 'transform,opacity',
            },
            0.38
          );

        // 2. Scroll-driven multi-plane depth parallax across hero layers
        const scrollTl = gsap.timeline({
          scrollTrigger: {
            trigger: el,
            start: 'top top',
            end: 'bottom top',
            scrub: 0.75,
          },
        });

        scrollTl
          .to(
            depthScrollRef.current,
            {
              y: 120,
              scale: 0.96,
              opacity: 0.35,
              ease: 'none',
            },
            0
          )
          .to(
            portraitScrollRef.current,
            {
              y: 68,
              scale: 1.03,
              ease: 'none',
            },
            0
          )
          .to(
            roleScrollRef.current,
            {
              y: -36,
              opacity: 0.65,
              ease: 'none',
            },
            0
          )
          .to(
            cardScrollRef.current,
            {
              y: -58,
              opacity: 0.72,
              ease: 'none',
            },
            0
          )
          .to(
            bottomScrollRef.current,
            {
              y: -20,
              ease: 'none',
            },
            0
          );
      });

      // 3. Subtle desktop pointer depth parallax via quickTo
      mm.add(
        '(prefers-reduced-motion: no-preference) and (hover: hover) and (pointer: fine)',
        () => {
          const depthX = gsap.quickTo(depthPointerRef.current, 'x', {
            duration: 0.9,
            ease: 'power3.out',
          });
          const depthY = gsap.quickTo(depthPointerRef.current, 'y', {
            duration: 0.9,
            ease: 'power3.out',
          });
          const portraitX = gsap.quickTo(portraitPointerRef.current, 'x', {
            duration: 0.85,
            ease: 'power3.out',
          });
          const portraitY = gsap.quickTo(portraitPointerRef.current, 'y', {
            duration: 0.85,
            ease: 'power3.out',
          });
          const cardX = gsap.quickTo(cardPointerRef.current, 'x', {
            duration: 0.75,
            ease: 'power3.out',
          });
          const cardY = gsap.quickTo(cardPointerRef.current, 'y', {
            duration: 0.75,
            ease: 'power3.out',
          });

          const onMove = (event: PointerEvent) => {
            const rect = el.getBoundingClientRect();
            const nx = (event.clientX - rect.left) / rect.width - 0.5;
            const ny = (event.clientY - rect.top) / rect.height - 0.5;

            depthX(-nx * 24);
            depthY(-ny * 12);
            portraitX(nx * 14);
            portraitY(ny * 6);
            cardX(nx * 10);
            cardY(ny * 7);
          };

          const onLeave = () => {
            depthX(0);
            depthY(0);
            portraitX(0);
            portraitY(0);
            cardX(0);
            cardY(0);
          };

          el.addEventListener('pointermove', onMove, { passive: true });
          el.addEventListener('pointerleave', onLeave, { passive: true });

          return () => {
            el.removeEventListener('pointermove', onMove);
            el.removeEventListener('pointerleave', onLeave);
          };
        }
      );

      // 4. Oxnod hero-exit 5-column stepped scroll wipe (desktop >= 992px, locked to Obsidian surface)
      mm.add('(min-width: 992px) and (prefers-reduced-motion: no-preference)', () => {
        const heroBg = heroBgRef.current;
        if (!heroBg) return;

        const q = gsap.utils.selector(heroBg);
        const heroExitTl = gsap.timeline({
          scrollTrigger: {
            trigger: heroBg,
            start: 'clamp(top bottom)',
            end: 'clamp(top top)',
            scrub: 1,
          },
        });

        heroExitTl
          .to(q('[data-item-1]'), { height: '20rem', duration: 1, ease: 'none' }, 0)
          .to(q('[data-item-2]'), { height: '30rem', duration: 1, ease: 'none' }, 0)
          .to(q('[data-item-3]'), { height: '45rem', duration: 1, ease: 'none' }, 0);
      });
    }, heroRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={heroRef}
      aria-label="Introduction"
      style={{ position: 'relative', overflow: 'hidden' }}
      className="hero-viewport flex min-h-[100svh] flex-col"
    >
      {/* Layer 0 is prepended directly by unaltered wavy-hero.js at zIndex: 0 */}

      {/* Layer 1: Subtle edge/bottom vignette protecting ink legibility */}
      <div className="hero-vignette" aria-hidden="true" />

      {/* Layer 2: Giant translucent depth display wordmark behind portrait head, nudged down 10px with equal character spacing */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-[calc(clamp(4rem,8vh,6.25rem)+10px)] z-[2] mx-auto flex w-full max-w-[1640px] justify-center overflow-hidden px-[var(--hero-padding-x)]"
      >
        <div ref={depthScrollRef} className="w-full will-change-transform">
          <div ref={depthPointerRef} className="w-full will-change-transform">
            <span translate="no" className="hero-depth-wordmark">
              {DEPTH_WORDMARK_CHARS.map((char, index) => (
                <span key={`${char}-${index}`} className="hero-depth-char-clip">
                  <span className="hero-depth-char">{char}</span>
                </span>
              ))}
            </span>
          </div>
        </div>
      </div>

      {/* Layer 3: Centered transparent photographic portrait anchored flush to bottom */}
      <div className="pointer-events-none absolute inset-x-0 bottom-[-6px] z-10 flex justify-center overflow-hidden">
        <div ref={portraitScrollRef} className="will-change-transform">
          <div ref={portraitPointerRef} className="will-change-transform">
            <img
              ref={portraitImgRef}
              src="/assets/portrait-hero.png"
              alt="Portrait of Ponaka Venkata Sai wearing black glasses and a matte black collared polo shirt lit by warm ember studio light"
              width={1448}
              height={1086}
              fetchPriority="high"
              decoding="sync"
              draggable={false}
              className="h-[69svh] w-auto max-w-none select-none object-contain object-bottom sm:h-[75svh] md:h-[85svh] lg:h-[89svh]"
            />
          </div>
        </div>
      </div>

      {/* Layer 4: Foreground navigation, top-left role statement, symmetrically bottom-right aligned Let's Talk card, bottom-left name & bottom-center CTA */}
      <div className="relative z-20 mx-auto flex min-h-[100svh] w-full max-w-[1640px] flex-1 flex-col justify-between px-[var(--hero-padding-x)]">
        <HeroHeader />

        {/* Middle Editorial Band: Minimal left-top role copy (desktop Let's Talk card positioned symmetrically on Layer 4) */}
        <div className="mb-auto mt-[4.5rem] grid grid-cols-1 items-center gap-6 py-1 sm:mt-14 md:my-0 md:flex-1 md:grid-cols-1 md:items-start md:py-0">
          {/* Left Minimalist Role Copy */}
          <div
            ref={roleScrollRef}
            className="max-w-[290px] sm:max-w-[320px] md:mt-[var(--hero-editorial-gap)] md:self-start"
          >
            <span
              data-hero-rule
              aria-hidden="true"
              className="mb-4 block h-[1.5px] w-4 bg-white/80"
            />
            <p className="text-[0.8125rem] font-normal uppercase leading-[1.64] tracking-[0.055em] text-white/92 sm:text-[0.875rem]">
              {PORTFOLIO.manifestoLines.map((line) => (
                <span key={line} className="block overflow-hidden">
                  <span data-hero-line className="block">
                    {line}
                  </span>
                </span>
              ))}
            </p>
          </div>
        </div>

        {/* Desktop Right Let's Talk Card: bottom gap matches left-side role copy top spacing */}
        <div className="hidden md:block md:absolute md:bottom-[var(--hero-editorial-gap)] md:right-[var(--hero-padding-x)]">
          <div ref={cardScrollRef} className="will-change-transform">
            <div ref={cardPointerRef} className="will-change-transform">
              <div data-hero-card>
                <LetsTalkCard className="w-[348px] lg:w-[392px]" />
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Anchor Row: Left ©2026 VENKATA SAI + Centered Download Resume + Balanced Right Spacer */}
        <div
          ref={bottomScrollRef}
          className="grid grid-cols-1 items-start gap-2.5 pb-4 md:grid-cols-[1fr_auto_1fr] md:items-end md:gap-6 md:pb-[var(--hero-padding-y)]"
        >
          <div data-hero-bottom className="min-w-0 md:justify-self-start">
            <p className="mb-0.5 text-[0.75rem] font-medium tracking-[-0.01em] text-white/92 tabular-nums sm:mb-1 sm:text-[1rem]">
              {PORTFOLIO.yearStamp}
            </p>
            <h1 translate="no" className="hero-wordmark">
              {PORTFOLIO.displayWordmark}
            </h1>
          </div>

          <div data-hero-bottom className="justify-self-start md:justify-self-center">
            <LetsTalkActionButton
              href={PORTFOLIO.resume.href}
              download={PORTFOLIO.resume.fileName}
              label={PORTFOLIO.resume.label}
              direction="down"
              size="lg"
            />
          </div>

          {/* Mobile-only Let's Talk card cleanly stacked below */}
          <div data-hero-bottom className="w-full max-w-[392px] md:hidden">
            <LetsTalkCard className="w-full" />
          </div>

          <div className="hidden md:block" aria-hidden="true" />
        </div>
      </div>

      {/* Oxnod Hero-Exit 5-Column Stepped Scroll Wipe (locked to portfolio Obsidian surface) */}
      <div ref={heroBgRef} className="hero-bg" aria-hidden="true">
        <div data-item-1="" className="bg-item" />
        <div data-item-2="" className="bg-item" />
        <div data-item-3="" className="bg-item" />
        <div data-item-2="" className="bg-item" />
        <div data-item-1="" className="bg-item" />
      </div>
    </section>
  );
}

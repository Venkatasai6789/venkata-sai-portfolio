import { useLayoutEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { Link } from 'react-router-dom';
import { ContactFunnelStage } from '../components/ContactFunnelStage';
import { useCurtainTransition } from '../components/CurtainTransitionProvider';
import { KineticNavLink } from '../components/KineticNavLink';
import { ProjectUTrack } from '../components/ProjectUTrack';
import { ThemeBackdrop } from '../components/ThemeBackdrop';
import { PORTFOLIO } from '../data/portfolio';

export function ContactPage() {
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [stepImpulseKey, setStepImpulseKey] = useState(0);
  const pageRef = useRef<HTMLDivElement>(null);
  const headerRef = useRef<HTMLElement>(null);
  const wasTransitioningRef = useRef(false);
  const { isTransitioning, navigateToRoute } = useCurtainTransition();

  useLayoutEffect(() => {
    const headerEl = headerRef.current;
    if (!headerEl) return;

    if (isTransitioning) {
      wasTransitioningRef.current = true;
      gsap.killTweensOf(headerEl);
      gsap.set(headerEl, { autoAlpha: 0 });
      return;
    }

    if (!wasTransitioningRef.current) return;
    wasTransitioningRef.current = false;

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    gsap.killTweensOf(headerEl);
    gsap.fromTo(
      headerEl,
      { autoAlpha: 0, y: reduced ? 0 : -8 },
      {
        autoAlpha: 1,
        y: 0,
        duration: reduced ? 0.16 : 0.3,
        ease: 'power2.out',
        clearProps: 'opacity,visibility,transform',
      },
    );
  }, [isTransitioning]);

  useLayoutEffect(() => {
    const pageEl = pageRef.current;
    if (!pageEl) return;

    let cancelled = false;

    const ctx = gsap.context(() => {
      const mm = gsap.matchMedia();

      mm.add('(prefers-reduced-motion: no-preference)', () => {
        const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });

        tl.from(
          '[data-contact-header]',
          {
            y: -10,
            opacity: 0,
            duration: 0.48,
            clearProps: 'transform,opacity',
          },
          0.02,
        ).from(
          '[data-contact-utrack]',
          {
            y: 22,
            opacity: 0,
            duration: 0.72,
            clearProps: 'transform,opacity',
          },
          0.18,
        );
      });
    }, pageRef);

    document.fonts?.ready.then(() => {
      if (!cancelled) {
        window.dispatchEvent(new Event('resize'));
      }
    });

    return () => {
      cancelled = true;
      ctx.revert();
    };
  }, []);

  const handleHomeClick = (event: React.MouseEvent<HTMLAnchorElement>) => {
    if (
      event.button === 0 &&
      !event.metaKey &&
      !event.ctrlKey &&
      !event.shiftKey &&
      !event.altKey
    ) {
      event.preventDefault();
      navigateToRoute('/', 'Home');
    }
  };

  return (
    <div
      ref={pageRef}
      data-tone-section="dark"
      className="funnel-shell flex min-h-[100svh] flex-col justify-between"
    >
      <ThemeBackdrop watchKey="contact" />

      {/* Minimal 2-Zone Stationary Dark Header (Brand left, Back to Home right) */}
      <header
        ref={headerRef}
        data-contact-header
        inert={isTransitioning || undefined}
        className="relative z-30 mx-auto flex w-full max-w-[1640px] items-center justify-between px-[var(--hero-padding-x)] py-5 md:py-6"
      >
        <Link
          to="/"
          translate="no"
          onClick={handleHomeClick}
          className="inline-flex min-h-[44px] items-center text-[1.25rem] font-bold tracking-[-0.03em] text-[var(--f-fg)] no-underline transition-opacity duration-200 hover:opacity-75 md:text-[1.45rem]"
        >
          {PORTFOLIO.brandMark}
        </Link>

        <KineticNavLink
          label="Back to Home"
          href="/"
          onClick={handleHomeClick}
          className="text-[1.0625rem] font-semibold tracking-[-0.015em] text-[var(--f-fg)] md:text-[1.125rem]"
        />
      </header>

      {/* Centered Obsidian Dark-Theme Multi-Step Conversational Contact Stage */}
      <main
        id="main-content"
        className="funnel-main relative z-20 mx-auto flex w-full max-w-[1120px] flex-1 flex-col items-center justify-center px-[var(--hero-padding-x)] py-6 sm:py-8"
      >
        <ContactFunnelStage
          onSubmittedChange={setIsSubmitted}
          onStepAdvance={() => setStepImpulseKey((k) => k + 1)}
        />
      </main>

      {/* Concave 3D Cylindrical Gallery-Only Image Strip (Zero text, zero hover states) */}
      <div className="relative z-10 pb-5 pt-2 sm:pb-8 sm:pt-3">
        <ProjectUTrack
          items={PORTFOLIO.gallery.items}
          isDismissed={isSubmitted}
          stepImpulseKey={stepImpulseKey}
        />
      </div>
    </div>
  );
}

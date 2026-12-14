import { useLayoutEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { Link } from 'react-router-dom';
import { ContactFunnelStage } from '../components/ContactFunnelStage';
import { KineticNavLink } from '../components/KineticNavLink';
import { ProjectUTrack } from '../components/ProjectUTrack';
import { PORTFOLIO } from '../data/portfolio';

export function ContactPage() {
  const [isSubmitted, setIsSubmitted] = useState(false);
  const pageRef = useRef<HTMLDivElement>(null);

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
            y: -12,
            opacity: 0,
            duration: 0.52,
            clearProps: 'transform,opacity',
          },
          0.02
        )
          .from(
            '[data-contact-rule]',
            {
              scaleX: 0,
              transformOrigin: 'center center',
              duration: 0.48,
              clearProps: 'transform',
            },
            0.08
          )
          .from(
            '[data-contact-motto]',
            {
              yPercent: 112,
              opacity: 0,
              duration: 0.62,
              ease: 'power4.out',
              clearProps: 'transform,opacity',
            },
            0.12
          )
          .from(
            '[data-contact-channels]',
            {
              y: 12,
              opacity: 0,
              duration: 0.48,
              clearProps: 'transform,opacity',
            },
            0.42
          )
          .from(
            '[data-contact-utrack]',
            {
              y: 28,
              opacity: 0,
              filter: 'blur(8px)',
              duration: 0.85,
              clearProps: 'transform,opacity,filter',
            },
            0.3
          );
      });
    }, pageRef);

    document.fonts?.ready.then(() => {
      if (!cancelled) {
        // Trigger a fresh layout tick after Archivo settles
        window.dispatchEvent(new Event('resize'));
      }
    });

    return () => {
      cancelled = true;
      ctx.revert();
    };
  }, []);

  return (
    <div ref={pageRef} className="funnel-shell flex min-h-[100svh] flex-col justify-between text-white">
      {/* Aligned 3-zone Subpage Header matching HeroSection grid */}
      <header
        data-contact-header
        className="relative z-30 mx-auto grid w-full max-w-[1640px] grid-cols-[1fr_auto] items-center px-[var(--hero-padding-x)] pt-[var(--hero-padding-y)] pb-2 md:grid-cols-[1fr_auto_1fr]"
      >
        <div className="justify-self-start">
          <Link
            to="/"
            translate="no"
            className="inline-flex min-h-[44px] items-center text-[1.35rem] font-bold tracking-[-0.03em] text-white no-underline transition-opacity duration-200 hover:opacity-85 md:text-[1.5rem]"
          >
            {PORTFOLIO.brandMark}
          </Link>
        </div>

        <p className="hidden items-center gap-2 text-[0.8125rem] font-medium tracking-[-0.005em] text-[var(--about-eyebrow-ink)] md:inline-flex">
          <span
            aria-hidden="true"
            className="h-1.5 w-1.5 shrink-0 rounded-[1px] bg-[var(--prim-ember-400)]"
          />
          <span>Open to SWE, Applied AI &amp; Security Internships</span>
        </p>

        <div className="justify-self-end">
          <KineticNavLink
            label="Back to Home"
            href="/"
            className="text-[0.9375rem] font-medium"
          />
        </div>
      </header>

      {/* Centered Multi-Step Lead Funnel Stage */}
      <main
        id="main-content"
        className="relative z-20 mx-auto flex w-full max-w-[1440px] flex-1 flex-col items-center justify-center px-[var(--hero-padding-x)] py-5"
      >
        {!isSubmitted && (
          <div className="mb-5 flex flex-col items-center gap-2.5 text-center">
            <span
              data-contact-rule
              aria-hidden="true"
              className="block h-[1.5px] w-7 bg-[var(--prim-ember-400)]"
            />
            <span className="block overflow-hidden py-[0.04em] -my-[0.04em]">
              <p
                data-contact-motto
                className="text-[clamp(0.875rem,1.05vw,1rem)] font-medium tracking-[-0.01em] text-[var(--prim-hero-cream)]"
              >
                Let the work speak for itself.
              </p>
            </span>
          </div>
        )}

        <ContactFunnelStage onSubmittedChange={setIsSubmitted} />

        {!isSubmitted && (
          <nav
            data-contact-channels
            aria-label="Direct contact channels"
            className="mt-5 flex flex-wrap items-center justify-center gap-x-4 gap-y-1 text-[0.8125rem] text-white/60"
          >
            <a
              href={PORTFOLIO.contact.mailto}
              className="inline-flex min-h-[36px] items-center text-[var(--about-eyebrow-ink)] no-underline transition-colors duration-200 hover:text-white"
            >
              {PORTFOLIO.contact.email}
            </a>
            <span aria-hidden="true" className="text-white/25">
              ·
            </span>
            <a
              href={PORTFOLIO.contact.github}
              target="_blank"
              rel="noreferrer"
              className="inline-flex min-h-[36px] items-center text-white/70 no-underline transition-colors duration-200 hover:text-white"
            >
              GitHub
            </a>
            <span aria-hidden="true" className="text-white/25">
              ·
            </span>
            <a
              href={PORTFOLIO.contact.linkedin}
              target="_blank"
              rel="noreferrer"
              className="inline-flex min-h-[36px] items-center text-white/70 no-underline transition-colors duration-200 hover:text-white"
            >
              LinkedIn
            </a>
            <span aria-hidden="true" className="text-white/25">
              ·
            </span>
            <a
              href={PORTFOLIO.resume.href}
              download={PORTFOLIO.resume.fileName}
              className="inline-flex min-h-[36px] items-center text-white/70 no-underline transition-colors duration-200 hover:text-white"
            >
              Resume PDF
            </a>
          </nav>
        )}
      </main>

      {/* Bottom 3D Concave U-Curve Rolling Projects (unobstructed, auto-dismissed on accept) */}
      <ProjectUTrack projects={PORTFOLIO.featuredProjects} isDismissed={isSubmitted} />
    </div>
  );
}

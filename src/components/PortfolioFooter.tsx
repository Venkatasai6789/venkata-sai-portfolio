import { type MouseEvent, type RefObject, useEffect, useLayoutEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Link, useLocation } from 'react-router-dom';
import { type FooterLinkItem, PORTFOLIO } from '../data/portfolio';
import { scrollToTarget } from '../lib/scroll';
import { ArrowDownTrayIcon, CheckConfirmIcon } from './ArrowDiagonalIcon';
import { useCurtainTransition } from './CurtainTransitionProvider';
import { KineticCharacters } from './KineticNavLink';
import { LetsTalkActionButton } from './LetsTalkCard';

gsap.registerPlugin(ScrollTrigger);

interface PortfolioFooterProps {
  variant?: 'full' | 'compact';
  curtainTriggerRef?: RefObject<HTMLElement | null>;
  isCurtainActive?: boolean;
}

function FooterDiagonalGlyph({ size = 20 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 20 20"
      fill="none"
      aria-hidden="true"
      className="shrink-0"
    >
      <path
        d="M5.25 14.75L14.75 5.25M14.75 5.25H7.25M14.75 5.25V12.75"
        stroke="currentColor"
        strokeWidth="1.35"
        strokeLinecap="square"
      />
    </svg>
  );
}

function FooterDownShaftGlyph({ size = 20 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 20 20"
      fill="none"
      aria-hidden="true"
      className="shrink-0"
    >
      <path
        d="M10 3.25V13.25M10 13.25L5.75 9M10 13.25L14.25 9"
        stroke="currentColor"
        strokeWidth="1.35"
        strokeLinecap="square"
      />
    </svg>
  );
}

/** Dual-glyph vector arrow stage matching the portfolio CTA exit/enter choreography. */
function FooterRowArrow({
  isDownload = false,
  confirmed = false,
  size = 20,
}: {
  isDownload?: boolean;
  confirmed?: boolean;
  size?: number;
}) {
  if (isDownload) {
    return (
      <span
        className="cta-arrow-stage cta-arrow-stage--down footer-row-arrow"
        data-confirmed={confirmed ? 'true' : undefined}
        aria-hidden="true"
      >
        <span className="cta-download-layer">
          <span className="cta-download-shaft-clip">
            <span className="cta-arrow-glyph cta-arrow-down-out">
              <FooterDownShaftGlyph size={size} />
            </span>
            <span className="cta-arrow-glyph cta-arrow-down-in">
              <FooterDownShaftGlyph size={size} />
            </span>
          </span>
          <ArrowDownTrayIcon className="cta-arrow-tray" size={size} />
        </span>
        <CheckConfirmIcon className="cta-confirm-glyph text-white" size={size - 2} />
      </span>
    );
  }

  return (
    <span className="cta-arrow-stage footer-row-arrow" aria-hidden="true">
      <span className="cta-arrow-glyph cta-arrow-ne-out">
        <FooterDiagonalGlyph size={size} />
      </span>
      <span className="cta-arrow-glyph cta-arrow-ne-in">
        <FooterDiagonalGlyph size={size} />
      </span>
    </span>
  );
}

function FooterNavLink({ item }: { item: FooterLinkItem }) {
  const { pathname } = useLocation();
  const isDownload = Boolean(item.download);
  const [downloadConfirmed, setDownloadConfirmed] = useState(false);
  const confirmTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (confirmTimerRef.current !== null) {
        window.clearTimeout(confirmTimerRef.current);
      }
    };
  }, []);

  const triggerDownloadConfirm = () => {
    if (!isDownload) return;
    setDownloadConfirmed(true);
    if (confirmTimerRef.current !== null) {
      window.clearTimeout(confirmTimerRef.current);
    }
    confirmTimerRef.current = window.setTimeout(() => {
      setDownloadConfirmed(false);
      confirmTimerRef.current = null;
    }, 1400);
  };

  const inner = (
    <>
      <span className="cta-char-stage footer-row-label">
        <KineticCharacters label={item.label} />
      </span>
      <FooterRowArrow isDownload={isDownload} confirmed={downloadConfirmed} size={20} />
    </>
  );

  if (item.to) {
    return (
      <Link to={item.to} aria-label={item.ariaLabel ?? item.label} className="footer-row-link">
        {inner}
      </Link>
    );
  }

  const href = item.href ?? '#';

  if (href.startsWith('/#')) {
    const targetId = href.slice(2);

    const handleHashClick = (event: MouseEvent<HTMLAnchorElement>) => {
      if (
        pathname !== '/' ||
        event.button !== 0 ||
        event.metaKey ||
        event.ctrlKey ||
        event.shiftKey ||
        event.altKey
      ) {
        return;
      }

      const el = document.getElementById(targetId);
      if (!el) return;

      event.preventDefault();
      window.history.replaceState(null, '', `/#${targetId}`);
      const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      scrollToTarget(el, reduced);
    };

    return (
      <Link
        to={href}
        onClick={handleHashClick}
        aria-label={item.ariaLabel ?? item.label}
        className="footer-row-link"
      >
        {inner}
      </Link>
    );
  }

  return (
    <a
      href={href}
      download={item.download}
      target={item.external ? '_blank' : undefined}
      rel={item.external ? 'noreferrer' : undefined}
      aria-label={item.ariaLabel ?? item.label}
      onClick={triggerDownloadConfirm}
      className="footer-row-link"
    >
      {inner}
    </a>
  );
}

/** Compact obsidian footer bar retained on Case Study and fallback pages. */
function CompactFooter() {
  return (
    <footer className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-4 border-t border-[var(--f-rule)] px-[var(--hero-padding-x)] py-10 text-[0.8125rem] text-[var(--f-fg2)]">
      <p translate="no">
        {PORTFOLIO.yearStamp} {PORTFOLIO.fullName}
      </p>
      <div className="flex flex-wrap items-center gap-5 sm:gap-6">
        <a
          href={PORTFOLIO.contact.github}
          target="_blank"
          rel="noreferrer"
          aria-label="GitHub"
          className="chr-hover text-[var(--f-fg2)] no-underline [--nav-link-color:var(--f-fg2)] [--nav-link-hover-color:var(--f-fg)]"
        >
          <KineticCharacters label="GitHub" />
        </a>
        <a
          href={PORTFOLIO.contact.linkedin}
          target="_blank"
          rel="noreferrer"
          aria-label="LinkedIn"
          className="chr-hover text-[var(--f-fg2)] no-underline [--nav-link-color:var(--f-fg2)] [--nav-link-hover-color:var(--f-fg)]"
        >
          <KineticCharacters label="LinkedIn" />
        </a>
        <a
          href={PORTFOLIO.contact.instagram}
          target="_blank"
          rel="noreferrer"
          aria-label="Instagram"
          className="chr-hover text-[var(--f-fg2)] no-underline [--nav-link-color:var(--f-fg2)] [--nav-link-hover-color:var(--f-fg)]"
        >
          <KineticCharacters label="Instagram" />
        </a>
        <a
          href={PORTFOLIO.resume.href}
          download={PORTFOLIO.resume.fileName}
          aria-label="Resume PDF"
          className="chr-hover text-[var(--f-fg2)] no-underline [--nav-link-color:var(--f-fg2)] [--nav-link-hover-color:var(--f-fg)]"
        >
          <KineticCharacters label="Resume PDF" />
        </a>
        <LetsTalkActionButton
          to={PORTFOLIO.letsTalkCard.href}
          label={PORTFOLIO.letsTalkCard.eyebrow}
          labelVariant="characters"
          direction="ne"
          size="compact"
        />
      </div>
    </footer>
  );
}

/**
 * Full-bleed atmospheric Home footer built over the Home wavy video loop.
 * Mirrors the minimalist 2-column reference architecture with unified kinetic
 * character-roll hovers and dual-glyph arrow transitions.
 */
function FullCinematicFooter({
  curtainTriggerRef,
  isCurtainActive = false,
}: {
  curtainTriggerRef?: RefObject<HTMLElement | null>;
  isCurtainActive?: boolean;
}) {
  const footerRef = useRef<HTMLElement>(null);
  const contentParallaxRef = useRef<HTMLDivElement>(null);
  const curtainDimRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const entranceTlRef = useRef<gsap.core.Timeline | null>(null);
  const { navigateToRoute } = useCurtainTransition();

  // Sync Home wavy video playback with viewport visibility and reduced-motion preference
  useEffect(() => {
    const footerEl = footerRef.current;
    const videoEl = videoRef.current;
    if (!footerEl || !videoEl) return;

    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    let isIntersecting = false;

    const syncPlayback = () => {
      if (motionQuery.matches || document.hidden || !isIntersecting) {
        videoEl.pause();
        return;
      }
      videoEl.play().catch(() => {});
    };

    const observer = new IntersectionObserver(
      (entries) => {
        isIntersecting = entries.some((entry) => entry.isIntersecting);
        syncPlayback();
      },
      { threshold: 0.05 }
    );

    observer.observe(footerEl);
    motionQuery.addEventListener('change', syncPlayback);
    document.addEventListener('visibilitychange', syncPlayback);

    return () => {
      observer.disconnect();
      motionQuery.removeEventListener('change', syncPlayback);
      document.removeEventListener('visibilitychange', syncPlayback);
      videoEl.pause();
    };
  }, []);

  // Scroll-triggered entrance choreography + curtain reveal scrim & parallax settle
  useLayoutEffect(() => {
    const footerEl = footerRef.current;
    if (!footerEl) return;

    let cancelled = false;
    const triggerEl =
      isCurtainActive && curtainTriggerRef?.current ? curtainTriggerRef.current : footerEl;
    const triggerStart = isCurtainActive && curtainTriggerRef?.current ? 'bottom 88%' : 'top 84%';

    const ctx = gsap.context(() => {
      const mm = gsap.matchMedia();

      mm.add('(prefers-reduced-motion: no-preference)', () => {
        const tl = gsap.timeline({
          defaults: { ease: 'power3.out' },
          scrollTrigger: {
            trigger: triggerEl,
            start: triggerStart,
            once: true,
          },
        });

        entranceTlRef.current = tl;

        tl.from(
          '[data-footer-brand]',
          {
            y: 12,
            opacity: 0,
            duration: 0.48,
            clearProps: 'transform,opacity',
          },
          0.04
        )
          .from(
            '[data-footer-col]',
            {
              y: 16,
              opacity: 0,
              duration: 0.5,
              stagger: 0.08,
              clearProps: 'transform,opacity',
            },
            0.14
          )
          .from(
            '[data-footer-bottom]',
            {
              y: 10,
              opacity: 0,
              duration: 0.42,
              clearProps: 'transform,opacity',
            },
            0.3
          );

        if (isCurtainActive && curtainTriggerRef?.current) {
          const isDesktop = window.matchMedia('(min-width: 768px)').matches;
          if (isDesktop) {
            if (curtainDimRef.current) {
              gsap.fromTo(
                curtainDimRef.current,
                { opacity: 0.48 },
                {
                  opacity: 0,
                  ease: 'none',
                  scrollTrigger: {
                    trigger: curtainTriggerRef.current,
                    start: 'bottom bottom',
                    end: 'bottom top',
                    scrub: true,
                  },
                }
              );
            }

            if (contentParallaxRef.current) {
              gsap.fromTo(
                contentParallaxRef.current,
                { y: 24 },
                {
                  y: 0,
                  ease: 'none',
                  scrollTrigger: {
                    trigger: curtainTriggerRef.current,
                    start: 'bottom bottom',
                    end: 'bottom top',
                    scrub: true,
                  },
                }
              );
            }
          } else if (curtainDimRef.current) {
            gsap.set(curtainDimRef.current, { opacity: 0 });
          }
        }

        return () => {
          entranceTlRef.current = null;
        };
      });
    }, footerRef);

    document.fonts?.ready.then(() => {
      if (!cancelled) {
        ScrollTrigger.refresh();
      }
    });

    return () => {
      cancelled = true;
      entranceTlRef.current = null;
      ctx.revert();
    };
  }, [curtainTriggerRef, isCurtainActive]);

  const skipEntrance = () => {
    const tl = entranceTlRef.current;
    if (tl && tl.isActive()) {
      tl.progress(1);
    }
  };

  // Ensure keyboard Tab into sticky curtain-revealed footer scrolls the upper curtain clear
  const handleFocusCapture = () => {
    skipEntrance();
    if (!isCurtainActive || !curtainTriggerRef?.current) return;
    const curtainBottom = curtainTriggerRef.current.getBoundingClientRect().bottom;
    if (curtainBottom > 40) {
      const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      scrollToTarget(Math.max(0, document.documentElement.scrollHeight - window.innerHeight), reduced);
    }
  };

  const handleBrandClick = (event: MouseEvent<HTMLAnchorElement>) => {
    if (
      event.button !== 0 ||
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey
    ) {
      return;
    }

    event.preventDefault();
    navigateToRoute('/', 'Home');
  };

  return (
    <footer
      ref={footerRef}
      aria-label="Site footer"
      onPointerDown={skipEntrance}
      onKeyDown={skipEntrance}
      onFocusCapture={handleFocusCapture}
      className="footer-shell"
    >
      {/* Static Poster Fallback + Home Wavy Video Loop */}
      <img
        src="/assets/Cinematic_Red-Orange_Glow_Gradient.png"
        alt=""
        aria-hidden="true"
        loading="eager"
        decoding="sync"
        className="footer-backdrop-media"
      />
      <video
        ref={videoRef}
        src="/assets/Cinematic_Red-Orange_Glow_Wavy.mp4"
        poster="/assets/Cinematic_Red-Orange_Glow_Gradient.png"
        loop
        muted
        playsInline
        preload="metadata"
        aria-hidden="true"
        className="footer-backdrop-media footer-backdrop-video"
      />
      <div className="footer-scrim" aria-hidden="true" />
      <div ref={curtainDimRef} className="footer-curtain-dim" aria-hidden="true" />

      {/* Three-Zone Minimalist Editorial Grid Aligned on Two Consistent Axes */}
      <div
        ref={contentParallaxRef}
        className="footer-inner mx-auto flex w-full max-w-[1640px] flex-1 flex-col justify-between will-change-transform"
      >
        {/* Top Zone: Minimal Brand Mark */}
        <div className="footer-top-row">
          <div data-footer-brand>
            <Link
              to="/"
              onClick={handleBrandClick}
              translate="no"
              className="footer-brand-mark"
              aria-label="Venkata Sai — Home"
            >
              {PORTFOLIO.brandMark}
            </Link>
          </div>
        </div>

        {/* Middle Zone: Symmetric 2-Column Hairline Directory */}
        <nav
          aria-label="Footer navigation"
          className="footer-grid footer-directory my-auto"
        >
          {PORTFOLIO.footer.columns.map((col) => (
            <div key={col.id} data-footer-col className="min-w-0">
              <h2 className="footer-col-heading">{col.heading}</h2>
              <ul className="mt-3 list-none p-0 md:mt-5">
                {col.items.map((item) => (
                  <li key={item.label}>
                    <FooterNavLink item={item} />
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </nav>

        {/* Bottom Zone: Copyright (Left) + Kinetic Social Links (Right, Aligned to Column 2) */}
        <div
          data-footer-bottom
          className="footer-grid footer-bottom items-center"
        >
          <p translate="no" className="footer-meta tabular-nums">
            {PORTFOLIO.footer.copyright}
          </p>

          <ul className="footer-socials list-none p-0">
            {PORTFOLIO.footer.socials.map((social) => (
              <li key={social.label}>
                <a
                  href={social.href}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={social.ariaLabel}
                  className="chr-hover footer-social-link"
                >
                  <span className="cta-char-stage">
                    <KineticCharacters label={social.label} />
                  </span>
                  <span className="cta-arrow-stage footer-social-arrow" aria-hidden="true">
                    <span className="cta-arrow-glyph cta-arrow-ne-out">
                      <FooterDiagonalGlyph size={12} />
                    </span>
                    <span className="cta-arrow-glyph cta-arrow-ne-in">
                      <FooterDiagonalGlyph size={12} />
                    </span>
                  </span>
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </footer>
  );
}

/** Shared portfolio footer supporting full Home showcase mode and compact subpage bar. */
export function PortfolioFooter({
  variant = 'compact',
  curtainTriggerRef,
  isCurtainActive = false,
}: PortfolioFooterProps) {
  if (variant === 'full') {
    return (
      <FullCinematicFooter
        curtainTriggerRef={curtainTriggerRef}
        isCurtainActive={isCurtainActive}
      />
    );
  }

  return <CompactFooter />;
}

import { type KeyboardEvent, type RefObject, useEffect, useLayoutEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Link, useLocation } from 'react-router-dom';
import { type FooterLinkItem, PORTFOLIO } from '../data/portfolio';
import { FooterChannelIcon } from './FooterIcons';
import { LetsTalkActionButton } from './LetsTalkCard';

gsap.registerPlugin(ScrollTrigger);

interface PortfolioFooterProps {
  variant?: 'full' | 'compact';
  curtainTriggerRef?: RefObject<HTMLElement | null>;
  isCurtainActive?: boolean;
}

const SIGNATURE_CHARS = Array.from(PORTFOLIO.displayWordmark);

function FooterNavLink({
  item,
  className = 'footer-row-link',
}: {
  item: FooterLinkItem;
  className?: string;
}) {
  const { pathname, hash } = useLocation();

  const content = (
    <>
      <span className="inline-flex min-w-0 items-center gap-2.5 truncate">
        {item.icon ? <FooterChannelIcon id={item.icon} size={15} /> : null}
        <span className="truncate">{item.label}</span>
      </span>
      {item.meta ? <span className="footer-row-meta">{item.meta}</span> : null}
    </>
  );

  if (item.to) {
    return (
      <Link to={item.to} className={className}>
        {content}
      </Link>
    );
  }

  const href = item.href ?? '#';

  if (href.startsWith('/#')) {
    const targetHash = href.slice(1);
    const targetId = href.slice(2);

    return (
      <Link
        to={href}
        onClick={() => {
          if (pathname === '/' && hash === targetHash) {
            const el = document.getElementById(targetId);
            const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
            el?.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth' });
          }
        }}
        className={className}
      >
        {content}
      </Link>
    );
  }

  return (
    <a
      href={href}
      target={item.external ? '_blank' : undefined}
      rel={item.external ? 'noreferrer' : undefined}
      className={className}
    >
      {content}
    </a>
  );
}

/** Compact obsidian footer bar retained on Case Study and fallback pages. */
function CompactFooter() {
  return (
    <footer className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-4 border-t border-white/10 px-[var(--hero-padding-x)] py-10 text-[0.8125rem] text-white/60">
      <p translate="no">
        {PORTFOLIO.yearStamp} {PORTFOLIO.fullName}
      </p>
      <div className="flex flex-wrap items-center gap-5 sm:gap-6">
        <a
          href={PORTFOLIO.contact.github}
          target="_blank"
          rel="noreferrer"
          className="text-white/75 no-underline transition-colors duration-200 hover:text-white"
        >
          GitHub
        </a>
        <a
          href={PORTFOLIO.contact.linkedin}
          target="_blank"
          rel="noreferrer"
          className="text-white/75 no-underline transition-colors duration-200 hover:text-white"
        >
          LinkedIn
        </a>
        <a
          href={PORTFOLIO.resume.href}
          download={PORTFOLIO.resume.fileName}
          className="text-white/75 no-underline transition-colors duration-200 hover:text-white"
        >
          Resume PDF
        </a>
        <LetsTalkActionButton
          to={PORTFOLIO.letsTalkCard.href}
          label={PORTFOLIO.letsTalkCard.eyebrow}
          direction="ne"
          size="compact"
        />
      </div>
    </footer>
  );
}

/**
 * Full-bleed Home footer pairing the hero wavy video backdrop (editorial copy only)
 * with a bottom-anchored, edge-to-edge Obsidian architectural slab.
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
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const [activeTabIndex, setActiveTabIndex] = useState(0);

  // Sync hero wavy video playback with viewport visibility and reduced-motion preference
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
          '[data-footer-headline-line]',
          {
            yPercent: 108,
            opacity: 0,
            duration: 0.65,
            stagger: 0.08,
            ease: 'power4.out',
            clearProps: 'transform,opacity',
          },
          0.04
        )
          .from(
            '[data-footer-lede]',
            {
              y: 14,
              opacity: 0,
              duration: 0.48,
              clearProps: 'transform,opacity',
            },
            0.18
          )
          .from(
            '[data-footer-slab]',
            {
              y: 26,
              opacity: 0,
              duration: 0.56,
              clearProps: 'transform,opacity',
            },
            0.24
          )
          .from(
            '[data-footer-brand]',
            {
              y: 12,
              opacity: 0,
              duration: 0.42,
              clearProps: 'transform,opacity',
            },
            0.34
          )
          .from(
            '[data-footer-card-line]',
            {
              yPercent: 108,
              opacity: 0,
              duration: 0.54,
              stagger: 0.07,
              ease: 'power4.out',
              clearProps: 'transform,opacity',
            },
            0.4
          )
          .from(
            '[data-footer-cta]',
            {
              y: 12,
              opacity: 0,
              duration: 0.42,
              clearProps: 'transform,opacity',
            },
            0.5
          )
          .from(
            '[data-footer-col]',
            {
              y: 14,
              opacity: 0,
              duration: 0.46,
              stagger: 0.08,
              clearProps: 'transform,opacity',
            },
            0.54
          )
          .from(
            '[data-footer-bottom]',
            {
              y: 8,
              opacity: 0,
              duration: 0.38,
              clearProps: 'transform,opacity',
            },
            0.76
          );

        if (isCurtainActive && curtainTriggerRef?.current) {
          if (curtainDimRef.current) {
            gsap.fromTo(
              curtainDimRef.current,
              { opacity: 0.52 },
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
              { y: 26 },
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
      window.scrollTo({
        top: Math.max(0, document.documentElement.scrollHeight - window.innerHeight),
        behavior: reduced ? 'auto' : 'smooth',
      });
    }
  };

  const handleBackToTop = () => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({ top: 0, left: 0, behavior: reduced ? 'auto' : 'smooth' });
  };

  const columns = PORTFOLIO.footer.columns;
  const activeColumn = columns[activeTabIndex] ?? columns[0];

  const handleTabKeyDown = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
    let nextIndex: number | null = null;
    if (event.key === 'ArrowRight') {
      nextIndex = (index + 1) % columns.length;
    } else if (event.key === 'ArrowLeft') {
      nextIndex = (index - 1 + columns.length) % columns.length;
    } else if (event.key === 'Home') {
      nextIndex = 0;
    } else if (event.key === 'End') {
      nextIndex = columns.length - 1;
    }

    if (nextIndex === null) return;
    event.preventDefault();
    setActiveTabIndex(nextIndex);
    tabRefs.current[nextIndex]?.focus();
  };

  return (
    <footer
      ref={footerRef}
      aria-labelledby="footer-heading"
      onPointerDown={skipEntrance}
      onKeyDown={skipEntrance}
      onFocusCapture={handleFocusCapture}
      className="footer-shell"
    >
      {/* Static Gradient Fallback + Hero Wavy Video Loop */}
      <img
        src="/assets/Cinematic_Red-Orange_Glow_Gradient.png"
        alt=""
        aria-hidden="true"
        loading="lazy"
        decoding="async"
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

      {/* Parallax Curtain Wrapper */}
      <div ref={contentParallaxRef} className="relative z-10 flex flex-1 flex-col justify-between will-change-transform">
        {/* Upper Video-Loop Editorial Band (Typography Only — No Badge or Pill Buttons) */}
        <div className="relative z-10 mx-auto flex w-full max-w-[1640px] flex-1 flex-col justify-center px-[var(--hero-padding-x)] py-12 md:py-14 lg:py-16">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,0.8fr)] lg:items-end lg:gap-12">
          <h2
            id="footer-heading"
            className="text-[clamp(2.375rem,4.9vw,4.5rem)] font-bold leading-[0.98] tracking-[-0.04em] text-white text-balance"
          >
            {PORTFOLIO.footer.headlineLines.map((line) => (
              <span key={line} className="block overflow-hidden py-[0.04em] -my-[0.04em]">
                <span data-footer-headline-line className="block">
                  {line}
                </span>
              </span>
            ))}
          </h2>

          <div data-footer-lede className="lg:justify-self-end lg:text-right">
            <p className="inline-flex items-start gap-2 text-[0.8125rem] font-medium tracking-[-0.01em] text-[var(--prim-hero-cream)] lg:items-center">
              <span
                aria-hidden="true"
                className="mt-[0.42em] h-1.5 w-1.5 shrink-0 rounded-[1px] bg-[var(--prim-ember-400)] lg:mt-0"
              />
              <span>{PORTFOLIO.footer.availabilityLabel}</span>
            </p>
            <p className="mt-3 max-w-[48ch] text-pretty text-[clamp(0.95rem,1.15vw,1.0625rem)] font-normal leading-[1.58] text-[rgba(255,224,198,0.88)] lg:ml-auto">
              {PORTFOLIO.footer.lede}
            </p>
          </div>
        </div>
      </div>

      {/* Full-Bleed Bottom-Anchored Obsidian Architectural Card (Fills Left, Right & Bottom) */}
      <div data-footer-slab className="footer-slab">
        <div className="mx-auto w-full max-w-[1640px] px-[var(--hero-padding-x)] pt-10 md:pt-12 lg:pt-14">
          <div className="lg:grid lg:grid-cols-[minmax(360px,1.35fr)_minmax(240px,0.85fr)_minmax(300px,1.1fr)] lg:gap-0">
            {/* Brand & CTA Column */}
            <div className="md:flex md:flex-wrap md:items-end md:justify-between md:gap-6 md:border-b md:border-[var(--footer-rule)] md:pb-7 lg:flex-col lg:items-start lg:justify-between lg:border-b-0 lg:pb-0 lg:pr-12">
              <div>
                <div data-footer-brand className="flex items-center">
                  <Link
                    to="/"
                    translate="no"
                    className="text-[1.45rem] font-bold tracking-[-0.03em] text-white no-underline transition-opacity duration-200 hover:opacity-85"
                  >
                    {PORTFOLIO.brandMark}
                  </Link>
                </div>

                <p className="mt-5 text-[clamp(1.375rem,1.9vw,1.875rem)] font-semibold leading-[1.18] tracking-[-0.03em] text-white md:mt-4 lg:mt-7">
                  {PORTFOLIO.footer.cardTaglineLines.map((line) => (
                    <span key={line} className="footer-card-line-clip">
                      <span data-footer-card-line className="block">
                        {line}
                      </span>
                    </span>
                  ))}
                </p>

                <p className="mt-3 text-[0.78rem] font-medium tracking-[-0.005em] text-[rgba(255,224,198,0.68)] tabular-nums">
                  {PORTFOLIO.footer.cardProofLine}
                </p>
              </div>

              <div data-footer-cta className="mt-6 flex flex-wrap items-center gap-3 md:mt-0 lg:mt-7">
                <LetsTalkActionButton
                  to={PORTFOLIO.letsTalkCard.href}
                  label={PORTFOLIO.letsTalkCard.eyebrow}
                  direction="ne"
                  size="lg"
                  ariaLabel="Let's Talk — Navigate to Contact page"
                />
                <a
                  href={PORTFOLIO.resume.href}
                  download={PORTFOLIO.resume.fileName}
                  className="footer-secondary-btn"
                >
                  <FooterChannelIcon id="download" size={15} />
                  <span>Resume PDF</span>
                </a>
              </div>
            </div>

            {/* Desktop & Tablet 2-Column Architectural Directory (>= 768px) */}
            <div className="hidden md:grid md:grid-cols-[minmax(220px,0.85fr)_minmax(300px,1.15fr)] md:gap-0 md:pt-7 lg:contents">
              {columns.map((col, idx) => (
                <div
                  key={col.id}
                  data-footer-col
                  className={
                    idx === 0
                      ? 'md:pr-8 lg:border-l lg:border-[var(--footer-rule)] lg:px-8 xl:px-10'
                      : 'border-l border-[var(--footer-rule)] pl-8 lg:pl-8 xl:pl-10'
                  }
                >
                  <h3 className="text-[1rem] font-semibold tracking-[-0.02em] text-white">
                    {col.heading}
                  </h3>
                  <ul className="mt-3.5 space-y-0.5 p-0 list-none">
                    {col.items.map((item) => (
                      <li key={item.label}>
                        <FooterNavLink item={item} />
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>

            {/* Mobile Accessible ARIA Tabbed Directory (< 768px) */}
            <div className="mt-8 md:hidden">
              <div
                role="tablist"
                aria-label="Footer navigation categories"
                className="footer-tablist"
              >
                {columns.map((col, idx) => {
                  const isSelected = idx === activeTabIndex;
                  return (
                    <button
                      key={col.id}
                      ref={(el) => {
                        tabRefs.current[idx] = el;
                      }}
                      id={`footer-tab-${col.id}`}
                      type="button"
                      role="tab"
                      aria-selected={isSelected}
                      aria-controls={`footer-panel-${col.id}`}
                      tabIndex={isSelected ? 0 : -1}
                      onClick={() => setActiveTabIndex(idx)}
                      onKeyDown={(event) => handleTabKeyDown(event, idx)}
                      className="footer-tab"
                    >
                      {col.mobileLabel}
                    </button>
                  );
                })}
              </div>

              <div
                key={activeColumn.id}
                id={`footer-panel-${activeColumn.id}`}
                role="tabpanel"
                aria-labelledby={`footer-tab-${activeColumn.id}`}
                className="footer-tabpanel mt-3 flex flex-col"
              >
                {activeColumn.items.map((item) => (
                  <FooterNavLink
                    key={item.label}
                    item={item}
                    className="footer-row-link min-h-[44px]"
                  />
                ))}
              </div>
            </div>
          </div>

          {/* Bottom Metadata Bar */}
          <div
            data-footer-bottom
            className="mt-9 flex flex-col gap-3 border-t border-[var(--footer-rule)] pt-5 text-[0.8125rem] text-[var(--footer-link-ink)] sm:flex-row sm:flex-wrap sm:items-center sm:justify-between md:mt-10"
          >
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
              <span>{PORTFOLIO.footer.locationMeta}</span>
              <span aria-hidden="true" className="hidden text-white/25 sm:inline">
                ·
              </span>
              <button
                type="button"
                onClick={handleBackToTop}
                className="inline-flex min-h-[36px] cursor-pointer items-center bg-transparent p-0 text-[0.8125rem] font-medium text-white/85 transition-colors duration-200 hover:text-[var(--footer-link-hover)]"
              >
                Back to Top &uarr;
              </button>
            </div>

            <p translate="no" className="tabular-nums text-white/70">
              {PORTFOLIO.footer.copyright}
            </p>
          </div>

          {/* Monumental Edge-to-Edge Signature Filling the Bottom Edge */}
          <div aria-hidden="true" className="mt-5 overflow-hidden pt-2 md:mt-7">
            <span translate="no" className="footer-signature-wordmark">
              {SIGNATURE_CHARS.map((char, index) => (
                <span key={`${char}-${index}`}>{char === ' ' ? '\u00A0' : char}</span>
              ))}
            </span>
          </div>
        </div>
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

import { type MouseEvent, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import gsap from 'gsap';
import { PORTFOLIO } from '../data/portfolio';
import { registerMelonEases } from '../lib/preloader-readiness';
import { setSmoothScrollPaused } from '../lib/smooth-scroll';
import { useTopbarScroll } from '../lib/use-topbar-scroll';
import { useCurtainTransition } from './CurtainTransitionProvider';
import { KineticNavLink } from './KineticNavLink';
import { LetsTalkActionButton } from './LetsTalkCard';

export interface HeroHeaderProps {
  gateMode?: 'waiting' | 'revealing' | 'ready';
  onSectionNavigate?: (href: string, label: string) => void;
  sectionTransitionActive?: boolean;
}

const SECTION_IDS = ['about', 'projects', 'experience', 'skills', 'gallery'] as const;

export function HeroHeader({
  gateMode = 'ready',
  onSectionNavigate,
  sectionTransitionActive = false,
}: HeroHeaderProps) {
  const { pathname } = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);
  const [activeHash, setActiveHash] = useState<string>('');
  const headerRef = useRef<HTMLElement>(null);
  const revealedRef = useRef(gateMode === 'ready');
  const wasTransitioningRef = useRef(false);

  const isHome = pathname === '/' || pathname === '';
  const { navigateToRoute } = useCurtainTransition();

  const handleBrandClick = (event: MouseEvent<HTMLAnchorElement>) => {
    setMenuOpen(false);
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

  useTopbarScroll(headerRef, {
    enabled: true,
    forceVisible: menuOpen || gateMode === 'waiting' || sectionTransitionActive,
    resetKey: pathname,
  });

  // Suppress the navigation bar while a curtain section reveal runs, then restore cleanly after reveal
  useLayoutEffect(() => {
    const headerEl = headerRef.current;
    if (!headerEl) return;

    if (sectionTransitionActive) {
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
  }, [sectionTransitionActive]);

  useLayoutEffect(() => {
    const headerEl = headerRef.current;
    if (!headerEl) return;

    registerMelonEases();
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (gateMode === 'waiting') {
      if (reduced) {
        gsap.set(headerEl, { opacity: 0 });
        return;
      }
      const ctx = gsap.context(() => {
        gsap.set('[data-hero-brand]', { y: -10, opacity: 0 });
        gsap.set('[data-hero-nav-item]', { yPercent: 115, opacity: 0 });
        gsap.set('[data-hero-nav-cta]', { y: -10, opacity: 0 });
      }, headerRef);
      return () => ctx.revert();
    }

    if (revealedRef.current || gateMode === 'ready') {
      gsap.set(headerEl, { clearProps: 'opacity' });
      revealedRef.current = true;
      return;
    }

    if (reduced) {
      gsap.fromTo(
        headerEl,
        { opacity: 0 },
        {
          opacity: 1,
          duration: 0.28,
          clearProps: 'opacity',
          onComplete: () => {
            revealedRef.current = true;
          },
        },
      );
      return;
    }

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        defaults: { ease: 'reveal' },
        onComplete: () => {
          revealedRef.current = true;
        },
      });
      tl.to('[data-hero-brand]', {
        y: 0,
        opacity: 1,
        duration: 0.52,
        clearProps: 'transform,opacity',
      }, 0.08)
        .to('[data-hero-nav-item]', {
          yPercent: 0,
          opacity: 1,
          duration: 0.62,
          stagger: 0.045,
          clearProps: 'transform,opacity',
        }, 0.1)
        .to('[data-hero-nav-cta]', {
          y: 0,
          opacity: 1,
          duration: 0.52,
          clearProps: 'transform,opacity',
        }, 0.14);
    }, headerRef);

    return () => ctx.revert();
  }, [gateMode]);

  useEffect(() => {
    if (!isHome) {
      setActiveHash('');
      return;
    }

    const targets = SECTION_IDS.map((id) => document.getElementById(id)).filter(
      (el): el is HTMLElement => Boolean(el),
    );
    if (!targets.length || typeof IntersectionObserver === 'undefined') return;

    const visibilityMap = new Map<string, number>();

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          visibilityMap.set(entry.target.id, entry.isIntersecting ? entry.intersectionRatio : 0);
        }
        let bestId = '';
        let bestRatio = 0;
        for (const id of SECTION_IDS) {
          const ratio = visibilityMap.get(id) ?? 0;
          if (ratio > bestRatio) {
            bestRatio = ratio;
            bestId = id;
          }
        }
        setActiveHash(bestRatio > 0.08 ? `#${bestId}` : '');
      },
      { rootMargin: '-25% 0px -45% 0px', threshold: [0, 0.1, 0.25, 0.5] },
    );

    targets.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [isHome, gateMode]);

  useEffect(() => {
    if (!menuOpen) return;

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setMenuOpen(false);
      }
    };

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    setSmoothScrollPaused(true);
    window.addEventListener('keydown', onKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      setSmoothScrollPaused(false);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [menuOpen]);

  return (
    <>
      <header
        ref={headerRef}
        data-hero-header
        inert={sectionTransitionActive || undefined}
        className="topbar"
      >
        <div className="topbar-inner mx-auto grid w-full max-w-[1640px] grid-cols-[1fr_auto] items-center px-[var(--hero-padding-x)] md:grid-cols-[1fr_auto_1fr]">
          <div className="justify-self-start">
            <Link
              to="/"
              translate="no"
              data-hero-brand
              onClick={handleBrandClick}
              className="topbar-brand inline-flex min-h-[44px] items-center text-[1.25rem] font-bold tracking-[-0.03em] no-underline transition-opacity duration-200 hover:opacity-85 md:text-[1.45rem]"
            >
              {PORTFOLIO.brandMark}
            </Link>
          </div>

          <nav
            aria-label="Primary navigation"
            className="hidden items-center justify-center gap-5 md:flex lg:gap-8 xl:gap-11"
          >
            {PORTFOLIO.navItems.map((item) => {
              const targetHref = isHome ? item.href : `/${item.href}`;
              const isCurrent = isHome && activeHash === item.href;

              return (
                <span
                  key={item.href}
                  className="-my-1 inline-block overflow-hidden py-1"
                >
                  <span data-hero-nav-item className="inline-block">
                    <KineticNavLink
                      label={item.label}
                      href={targetHref}
                      ariaCurrent={isCurrent ? 'location' : undefined}
                      className="topbar-link text-[1.0625rem] font-normal tracking-[-0.01em] lg:text-[1.125rem]"
                      onClick={(event) => {
                        if (isHome && onSectionNavigate && item.href.startsWith('#')) {
                          event.preventDefault();
                          onSectionNavigate(item.href, item.label);
                        }
                      }}
                    />
                  </span>
                </span>
              );
            })}
          </nav>

          <div className="justify-self-end md:hidden">
            <button
              type="button"
              aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={menuOpen}
              aria-controls="mobile-nav-drawer"
              onClick={() => setMenuOpen((prev) => !prev)}
              className="press-tactile inline-flex h-11 w-11 cursor-pointer flex-col items-center justify-center gap-[7px] rounded-[var(--radius-xs)] border border-transparent bg-transparent text-current"
            >
              <span
                aria-hidden="true"
                className={`block h-[1.5px] w-7 bg-current transition-transform duration-200 ease-out ${
                  menuOpen ? 'translate-y-[4.25px] rotate-45' : ''
                }`}
              />
              <span
                aria-hidden="true"
                className={`block h-[1.5px] w-7 bg-current transition-transform duration-200 ease-out ${
                  menuOpen ? '-translate-y-[4.25px] -rotate-45' : ''
                }`}
              />
            </button>
          </div>

          <div className="hidden justify-self-end md:block" data-hero-nav-cta>
            <LetsTalkActionButton
              to={PORTFOLIO.navCta.href}
              label={PORTFOLIO.navCta.label}
              labelVariant="characters"
              direction="ne"
              size="compact"
              ariaLabel={`${PORTFOLIO.navCta.label} — Navigate to Contact page`}
            />
          </div>
        </div>
      </header>

      {menuOpen && (
        <div
          id="mobile-nav-drawer"
          role="dialog"
          aria-modal="true"
          aria-label="Site navigation"
          data-lenis-prevent
          className="mobile-drawer fixed inset-0 z-50 flex flex-col justify-between bg-[#0A0808] px-6 pb-8 pt-6 text-white md:hidden"
        >
          <div className="flex items-center justify-between">
            <Link
              to="/"
              translate="no"
              onClick={handleBrandClick}
              className="inline-flex items-center text-[1.3rem] font-bold tracking-[-0.03em] text-white no-underline"
            >
              {PORTFOLIO.brandMark}
            </Link>
            <button
              type="button"
              aria-label="Close navigation menu"
              onClick={() => setMenuOpen(false)}
              className="press-tactile inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-[var(--radius-xs)] border border-white/15 bg-transparent text-white"
            >
              <svg
                width="18"
                height="18"
                viewBox="0 0 18 18"
                fill="none"
                aria-hidden="true"
              >
                <path
                  d="M3.5 3.5L14.5 14.5M14.5 3.5L3.5 14.5"
                  stroke="currentColor"
                  strokeWidth="1.6"
                  strokeLinecap="square"
                />
              </svg>
            </button>
          </div>

          <nav aria-label="Mobile navigation" className="my-auto flex flex-col gap-3 py-8">
            {PORTFOLIO.navItems.map((item) => {
              const targetHref = isHome ? item.href : `/${item.href}`;
              return (
                <Link
                  key={item.href}
                  to={targetHref}
                  onClick={(event) => {
                    setMenuOpen(false);
                    if (isHome && onSectionNavigate && item.href.startsWith('#')) {
                      event.preventDefault();
                      onSectionNavigate(item.href, item.label);
                    }
                  }}
                  className="inline-flex min-h-[48px] items-center border-b border-white/10 text-[1.75rem] font-bold tracking-[-0.03em] text-white/90 no-underline transition-colors duration-200 hover:text-white"
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          <div className="flex flex-col gap-3 border-t border-white/10 pt-5">
            <LetsTalkActionButton
              to={PORTFOLIO.navCta.href}
              label={PORTFOLIO.navCta.label}
              labelVariant="characters"
              direction="ne"
              size="lg"
              className="w-full justify-between"
              onClick={() => setMenuOpen(false)}
            />
            <LetsTalkActionButton
              href={PORTFOLIO.resume.href}
              download={PORTFOLIO.resume.fileName}
              label={PORTFOLIO.resume.label}
              labelVariant="characters"
              direction="down"
              size="lg"
              className="w-full justify-between"
              onClick={() => setMenuOpen(false)}
            />
            <p className="text-[0.78rem] text-white/60">{PORTFOLIO.contact.email}</p>
          </div>
        </div>
      )}
    </>
  );
}

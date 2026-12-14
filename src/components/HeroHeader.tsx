import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { PORTFOLIO } from '../data/portfolio';
import { KineticNavLink } from './KineticNavLink';
import { LetsTalkActionButton } from './LetsTalkCard';

export function HeroHeader() {
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    if (!menuOpen) return;

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setMenuOpen(false);
      }
    };

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [menuOpen]);

  return (
    <>
      <header
        data-hero-header
        className="relative z-30 grid w-full grid-cols-[1fr_auto] items-center pt-[var(--hero-padding-y)] md:grid-cols-[1fr_auto_1fr]"
      >
        <div className="justify-self-start">
          <Link
            to="/"
            translate="no"
            data-hero-brand
            className="inline-flex min-h-[44px] items-center text-[1.35rem] font-bold tracking-[-0.03em] text-white no-underline transition-opacity duration-200 hover:opacity-85 md:text-[1.5rem]"
          >
            {PORTFOLIO.brandMark}
          </Link>
        </div>

        <nav
          aria-label="Primary navigation"
          className="hidden items-center justify-center gap-5 md:flex lg:gap-8 xl:gap-11"
        >
          {PORTFOLIO.navItems.map((item) => (
            <span
              key={item.href}
              className="-my-1 inline-block overflow-hidden py-1"
            >
              <span data-hero-nav-item className="inline-block">
                <KineticNavLink
                  label={item.label}
                  href={item.href}
                  className="text-[0.9375rem] font-medium tracking-[-0.005em]"
                />
              </span>
            </span>
          ))}
        </nav>

        <div className="justify-self-end md:hidden">
          <button
            type="button"
            aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={menuOpen}
            aria-controls="mobile-nav-drawer"
            onClick={() => setMenuOpen((prev) => !prev)}
            className="press-tactile inline-flex h-11 w-11 cursor-pointer flex-col items-center justify-center gap-[7px] rounded-[var(--radius-xs)] border border-transparent bg-transparent text-white"
          >
            <span
              aria-hidden="true"
              className={`block h-[1.5px] w-7 bg-white transition-transform duration-200 ease-out ${
                menuOpen ? 'translate-y-[4.25px] rotate-45' : ''
              }`}
            />
            <span
              aria-hidden="true"
              className={`block h-[1.5px] w-7 bg-white transition-transform duration-200 ease-out ${
                menuOpen ? '-translate-y-[4.25px] -rotate-45' : ''
              }`}
            />
          </button>
        </div>

        <div className="hidden justify-self-end md:block" data-hero-nav-cta>
          <LetsTalkActionButton
            to={PORTFOLIO.navCta.href}
            label={PORTFOLIO.navCta.label}
            direction="ne"
            size="default"
            ariaLabel={`${PORTFOLIO.navCta.label} — Navigate to Contact page`}
          />
        </div>
      </header>

      {menuOpen && (
        <div
          id="mobile-nav-drawer"
          role="dialog"
          aria-modal="true"
          aria-label="Site navigation"
          className="mobile-drawer fixed inset-0 z-50 flex flex-col justify-between bg-[#0A0808]/98 px-6 pb-8 pt-6 backdrop-blur-md md:hidden"
        >
          <div className="flex items-center justify-between">
            <Link
              to="/"
              translate="no"
              onClick={() => setMenuOpen(false)}
              className="text-[1.35rem] font-bold tracking-[-0.03em] text-white no-underline"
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
            {PORTFOLIO.navItems.map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={() => setMenuOpen(false)}
                className="inline-flex min-h-[48px] items-center border-b border-white/10 text-[1.75rem] font-bold tracking-[-0.03em] text-white/90 no-underline transition-colors duration-200 hover:text-white"
              >
                {item.label}
              </a>
            ))}
          </nav>

          <div className="flex flex-col gap-3 border-t border-white/10 pt-5">
            <LetsTalkActionButton
              to={PORTFOLIO.navCta.href}
              label={PORTFOLIO.navCta.label}
              direction="ne"
              size="lg"
              className="w-full justify-between"
              onClick={() => setMenuOpen(false)}
            />
            <LetsTalkActionButton
              href={PORTFOLIO.resume.href}
              download={PORTFOLIO.resume.fileName}
              label={PORTFOLIO.resume.label}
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

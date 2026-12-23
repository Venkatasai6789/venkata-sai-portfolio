import { type MouseEvent, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { PORTFOLIO } from '../data/portfolio';
import { useCurtainTransition } from './CurtainTransitionProvider';
import { KineticCharacters } from './KineticNavLink';
import {
  ArrowDiagonalIcon,
  ArrowDownShaftIcon,
  ArrowDownTrayIcon,
  CheckConfirmIcon,
} from './ArrowDiagonalIcon';

export type KineticArrowDirection = 'ne' | 'down';
export type KineticLabelVariant = 'roll' | 'characters';

interface KineticArrowTileProps {
  direction?: KineticArrowDirection;
  className?: string;
  iconSize?: number;
  confirmed?: boolean;
}

/** White square tile hosting kinetic dual-glyph arrow transitions on hover/focus. */
export function KineticArrowTile({
  direction = 'ne',
  className = '',
  iconSize = 15,
  confirmed = false,
}: KineticArrowTileProps) {
  if (direction === 'down') {
    return (
      <span
        className={`cta-arrow-stage cta-arrow-stage--down ${className}`.trim()}
        data-confirmed={confirmed ? 'true' : undefined}
        aria-hidden="true"
      >
        <span className="cta-download-layer">
          <span className="cta-download-shaft-clip">
            <ArrowDownShaftIcon className="cta-arrow-glyph cta-arrow-down-out" size={iconSize} />
            <ArrowDownShaftIcon className="cta-arrow-glyph cta-arrow-down-in" size={iconSize} />
          </span>
          <ArrowDownTrayIcon className="cta-arrow-tray" size={iconSize} />
        </span>
        <CheckConfirmIcon className="cta-confirm-glyph" size={iconSize} />
      </span>
    );
  }

  return (
    <span className={`cta-arrow-stage ${className}`.trim()} aria-hidden="true">
      <ArrowDiagonalIcon className="cta-arrow-glyph cta-arrow-ne-out" size={iconSize} />
      <ArrowDiagonalIcon className="cta-arrow-glyph cta-arrow-ne-in" size={iconSize} />
    </span>
  );
}

/** Dual-layer masked label supporting block roll or per-character kinetic wave on hover/focus. */
function KineticButtonLabel({
  label,
  variant = 'roll',
}: {
  label: string;
  variant?: KineticLabelVariant;
}) {
  if (variant === 'characters') {
    return (
      <span className="cta-char-stage">
        <KineticCharacters label={label} />
      </span>
    );
  }

  return (
    <span className="cta-label-stage">
      <span className="cta-label-out">{label}</span>
      <span className="cta-label-in" aria-hidden="true">
        {label}
      </span>
    </span>
  );
}

interface LetsTalkActionButtonProps {
  label: string;
  labelVariant?: KineticLabelVariant;
  direction?: KineticArrowDirection;
  size?: 'compact' | 'default' | 'lg';
  to?: string;
  href?: string;
  download?: string;
  target?: string;
  rel?: string;
  type?: 'button' | 'submit' | 'reset';
  ariaLabel?: string;
  className?: string;
  onClick?: () => void;
}

/** Shared obsidian CTA button matching the Let's Talk card palette and white square arrow tile. */
export function LetsTalkActionButton({
  label,
  labelVariant = 'roll',
  direction = 'ne',
  size = 'default',
  to,
  href,
  download,
  target,
  rel,
  type = 'button',
  ariaLabel,
  className = '',
  onClick,
}: LetsTalkActionButtonProps) {
  const [downloadConfirmed, setDownloadConfirmed] = useState(false);
  const confirmTimerRef = useRef<number | null>(null);
  const { navigateToRoute, navigateToProjectCard } = useCurtainTransition();

  useEffect(() => {
    return () => {
      if (confirmTimerRef.current !== null) {
        window.clearTimeout(confirmTimerRef.current);
      }
    };
  }, []);

  const handleActionClick = (event?: MouseEvent<HTMLElement>) => {
    if (download) {
      setDownloadConfirmed(true);
      if (confirmTimerRef.current !== null) {
        window.clearTimeout(confirmTimerRef.current);
      }
      confirmTimerRef.current = window.setTimeout(() => {
        setDownloadConfirmed(false);
        confirmTimerRef.current = null;
      }, 1400);
    }
    onClick?.();

    if (
      to &&
      event &&
      event.button === 0 &&
      !event.metaKey &&
      !event.ctrlKey &&
      !event.shiftKey &&
      !event.altKey
    ) {
      if (to === '/contact') {
        event.preventDefault();
        navigateToRoute('/contact', 'Contact');
      } else if (to === '/#projects') {
        event.preventDefault();
        navigateToProjectCard();
      } else if (to.startsWith('/projects/')) {
        const projectId = to.slice('/projects/'.length);
        const match = PORTFOLIO.featuredProjects.find((p) => p.id === projectId);
        if (match) {
          event.preventDefault();
          navigateToRoute(to, match.title);
        }
      }
    }
  };

  const sizeClass =
    size === 'compact'
      ? 'obsidian-cta--compact'
      : size === 'lg'
        ? 'obsidian-cta--lg'
        : '';
  const iconSize = size === 'compact' ? 14 : size === 'lg' ? 16 : 15;
  const classes = `obsidian-cta ${sizeClass} ${className}`.trim();

  const content = (
    <>
      <KineticButtonLabel label={label} variant={labelVariant} />
      <KineticArrowTile
        direction={direction}
        confirmed={downloadConfirmed}
        className="obsidian-cta-tile"
        iconSize={iconSize}
      />
    </>
  );

  if (to) {
    return (
      <Link
        to={to}
        aria-label={ariaLabel}
        className={classes}
        onClick={handleActionClick}
      >
        {content}
      </Link>
    );
  }

  if (href) {
    return (
      <a
        href={href}
        download={download}
        target={target}
        rel={rel}
        aria-label={ariaLabel}
        className={classes}
        onClick={handleActionClick}
      >
        {content}
      </a>
    );
  }

  return (
    <button
      type={type}
      aria-label={ariaLabel}
      className={classes}
      onClick={handleActionClick}
    >
      {content}
    </button>
  );
}

/** Elevated obsidian Let's Talk card featuring portrait, role summary, and white square arrow tile. */
export function LetsTalkCard({ className = '' }: { className?: string }) {
  const { navigateToRoute } = useCurtainTransition();

  return (
    <Link
      to={PORTFOLIO.letsTalkCard.href}
      aria-label="Let's Talk — Navigate to Contact page"
      className={`contact-card ${className}`.trim()}
      onClick={(event) => {
        if (
          event.button === 0 &&
          !event.metaKey &&
          !event.ctrlKey &&
          !event.shiftKey &&
          !event.altKey
        ) {
          event.preventDefault();
          navigateToRoute(PORTFOLIO.letsTalkCard.href, 'Contact');
        }
      }}
    >
      <div className="contact-card-avatar">
        <img
          src="/assets/portrait-hero.png"
          alt=""
          aria-hidden="true"
          width={1448}
          height={1086}
          className="contact-card-avatar-img h-full w-full object-cover object-[51%_12%]"
        />
      </div>

      <div className="min-w-0 flex-1 pr-1">
        <p className="text-[0.78rem] font-normal leading-snug text-white/70">
          <KineticButtonLabel
            label={PORTFOLIO.letsTalkCard.eyebrow}
            variant="characters"
          />
        </p>
        <p
          translate="no"
          className="mt-1 truncate text-[0.95rem] font-semibold leading-tight tracking-[-0.01em] text-white"
        >
          {PORTFOLIO.letsTalkCard.name}
        </p>
        <p className="mt-1 truncate text-[0.75rem] font-normal leading-snug text-white/62">
          {PORTFOLIO.letsTalkCard.subtitle}
        </p>
      </div>

      <KineticArrowTile
        direction="ne"
        className="contact-card-action"
        iconSize={16}
      />
    </Link>
  );
}

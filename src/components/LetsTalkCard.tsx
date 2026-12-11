import { Link } from 'react-router-dom';
import { PORTFOLIO } from '../data/portfolio';
import { ArrowDiagonalIcon, ArrowDownIcon } from './ArrowDiagonalIcon';

export type KineticArrowDirection = 'ne' | 'down';

interface KineticArrowTileProps {
  direction?: KineticArrowDirection;
  className?: string;
  iconSize?: number;
}

/** White square tile hosting kinetic dual-glyph arrow transitions on hover/focus. */
export function KineticArrowTile({
  direction = 'ne',
  className = '',
  iconSize = 15,
}: KineticArrowTileProps) {
  const Icon = direction === 'down' ? ArrowDownIcon : ArrowDiagonalIcon;
  const outClass = direction === 'down' ? 'cta-arrow-down-out' : 'cta-arrow-ne-out';
  const inClass = direction === 'down' ? 'cta-arrow-down-in' : 'cta-arrow-ne-in';

  return (
    <span className={`cta-arrow-stage ${className}`.trim()} aria-hidden="true">
      <Icon className={`cta-arrow-glyph ${outClass}`} size={iconSize} />
      <Icon className={`cta-arrow-glyph ${inClass}`} size={iconSize} />
    </span>
  );
}

interface LetsTalkActionButtonProps {
  label: string;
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
  const sizeClass =
    size === 'compact'
      ? 'obsidian-cta--compact'
      : size === 'lg'
        ? 'obsidian-cta--lg'
        : '';
  const iconSize = size === 'compact' ? 14 : 15;
  const classes = `obsidian-cta ${sizeClass} ${className}`.trim();

  const content = (
    <>
      <span>{label}</span>
      <KineticArrowTile
        direction={direction}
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
        onClick={onClick}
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
        onClick={onClick}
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
      onClick={onClick}
    >
      {content}
    </button>
  );
}

/** Elevated obsidian Let's Talk card featuring portrait, role summary, and white square arrow tile. */
export function LetsTalkCard({ className = '' }: { className?: string }) {
  return (
    <Link
      to={PORTFOLIO.letsTalkCard.href}
      aria-label="Let's Talk — Navigate to Contact page"
      className={`contact-card press-tactile ${className}`.trim()}
    >
      <div className="contact-card-avatar">
        <img
          src="/assets/portrait-hero.png"
          alt=""
          aria-hidden="true"
          width={1448}
          height={1086}
          className="h-full w-full scale-[1.14] object-cover object-[51%_12%]"
        />
      </div>

      <div className="min-w-0 flex-1 pr-1">
        <p className="text-[0.78rem] font-normal leading-snug text-white/70">
          {PORTFOLIO.letsTalkCard.eyebrow}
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

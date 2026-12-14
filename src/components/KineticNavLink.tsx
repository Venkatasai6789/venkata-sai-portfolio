import type { CSSProperties } from 'react';
import { Link } from 'react-router-dom';

interface KineticNavLinkProps {
  label: string;
  href: string;
  className?: string;
  onClick?: () => void;
}

function StarGlyph() {
  return (
    <svg
      width="0.9em"
      height="0.9em"
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
      className="inline-block align-[-0.1em]"
    >
      <path d="M12 2C12 7.5 16.5 12 22 12C16.5 12 12 16.5 12 22C12 16.5 7.5 12 2 12C7.5 12 12 7.5 12 2Z" />
    </svg>
  );
}

function KineticGlyph({ char }: { char: string }) {
  if (char === ' ') return <>{'\u00A0'}</>;
  if (char === '✦' || char === '🞣') return <StarGlyph />;
  return <>{char}</>;
}

function KineticCharacters({ label }: { label: string }) {
  const chars = Array.from(label);
  const srText = label.replace(/[✦🞣]/g, '').trim();

  return (
    <>
      <span className="sr-only">{srText}</span>
      {chars.map((char, index) => {
        const isSpace = char === ' ';
        const style = { '--i': index } as CSSProperties;

        return (
          <span
            key={`${char}-${index}`}
            className={isSpace ? 'ch-wrap ch-space' : 'ch-wrap'}
            aria-hidden="true"
            style={style}
          >
            <span className="ch-top">
              <KineticGlyph char={char} />
            </span>
            <span className="ch-bot">
              <KineticGlyph char={char} />
            </span>
          </span>
        );
      })}
    </>
  );
}

export function KineticNavLink({
  label,
  href,
  className = '',
  onClick,
}: KineticNavLinkProps) {
  const isRoute = href.startsWith('/');
  const combinedClass = `chr-hover ${className}`.trim();

  if (isRoute) {
    return (
      <Link
        to={href}
        className={combinedClass}
        aria-label={label}
        onClick={onClick}
      >
        <KineticCharacters label={label} />
      </Link>
    );
  }

  return (
    <a
      href={href}
      className={combinedClass}
      aria-label={label}
      onClick={onClick}
    >
      <KineticCharacters label={label} />
    </a>
  );
}

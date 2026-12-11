import type { CSSProperties } from 'react';
import { Link } from 'react-router-dom';

interface KineticNavLinkProps {
  label: string;
  href: string;
  className?: string;
  onClick?: () => void;
}

function KineticCharacters({ label }: { label: string }) {
  const chars = Array.from(label);

  return (
    <>
      <span className="sr-only">{label}</span>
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
            <span className="ch-top">{isSpace ? '\u00A0' : char}</span>
            <span className="ch-bot">{isSpace ? '\u00A0' : char}</span>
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

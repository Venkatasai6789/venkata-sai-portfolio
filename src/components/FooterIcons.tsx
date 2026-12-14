import type { FooterChannelIconId } from '../data/portfolio';

/** Authored 1.6-stroke outline icons for footer channel links and actions. */
export function FooterChannelIcon({
  id,
  size = 15,
  className = '',
}: {
  id: FooterChannelIconId;
  size?: number;
  className?: string;
}) {
  const shared = {
    width: size,
    height: size,
    viewBox: '0 0 20 20',
    fill: 'none',
    'aria-hidden': true as const,
    className: `shrink-0 ${className}`.trim(),
  };

  switch (id) {
    case 'github':
      return (
        <svg {...shared}>
          <path
            d="M7.5 15.8C4.2 16.8 4.2 14.1 2.8 13.7M12.5 17.5V14.7C12.5 13.9 12.6 13.4 12.1 12.9C14.3 12.6 16.5 11.8 16.5 8.1C16.5 7.1 16.1 6.2 15.5 5.5C15.8 4.7 15.8 3.8 15.4 3C15.4 3 14.6 2.7 12.7 4C11.1 3.6 9.3 3.6 7.7 4C5.8 2.7 5 3 5 3C4.6 3.8 4.6 4.7 4.9 5.5C4.3 6.2 3.9 7.1 3.9 8.1C3.9 11.8 6.1 12.6 8.3 12.9C7.8 13.4 7.8 14 7.8 14.7V17.5"
            stroke="currentColor"
            strokeWidth="1.55"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );
    case 'linkedin':
      return (
        <svg {...shared}>
          <rect
            x="2.75"
            y="2.75"
            width="14.5"
            height="14.5"
            rx="2.2"
            stroke="currentColor"
            strokeWidth="1.55"
          />
          <path
            d="M6.5 8.75V13.75M6.5 6.25V6.35M9.75 13.75V10.5C9.75 9.35 10.65 8.6 11.7 8.6C12.75 8.6 13.5 9.3 13.5 10.5V13.75"
            stroke="currentColor"
            strokeWidth="1.55"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );
    case 'globe':
      return (
        <svg {...shared}>
          <circle cx="10" cy="10" r="7.25" stroke="currentColor" strokeWidth="1.55" />
          <path
            d="M2.9 10H17.1M10 2.75C12.1 5 13.2 7.45 13.2 10C13.2 12.55 12.1 15 10 17.25C7.9 15 6.8 12.55 6.8 10C6.8 7.45 7.9 5 10 2.75Z"
            stroke="currentColor"
            strokeWidth="1.55"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );
    case 'mail':
      return (
        <svg {...shared}>
          <rect
            x="2.75"
            y="4.5"
            width="14.5"
            height="11"
            rx="1.8"
            stroke="currentColor"
            strokeWidth="1.55"
          />
          <path
            d="M3.5 5.5L10 10.75L16.5 5.5"
            stroke="currentColor"
            strokeWidth="1.55"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );
    case 'phone':
      return (
        <svg {...shared}>
          <path
            d="M4.2 3.5H7.3L8.8 7.2L6.9 8.5C7.8 10.4 9.6 12.2 11.5 13.1L12.8 11.2L16.5 12.7V15.8C16.5 16.6 15.8 17.25 15 17.25C8.5 16.85 3.15 11.5 2.75 5C2.75 4.2 3.4 3.5 4.2 3.5Z"
            stroke="currentColor"
            strokeWidth="1.55"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );
    case 'download':
      return (
        <svg {...shared}>
          <path
            d="M10 3.25V12.5M10 12.5L6.5 9M10 12.5L13.5 9M3.75 15.75H16.25"
            stroke="currentColor"
            strokeWidth="1.55"
            strokeLinecap="square"
          />
        </svg>
      );
  }
}

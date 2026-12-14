interface ArrowIconProps {
  className?: string;
  size?: number;
}

export function ArrowDiagonalIcon({
  className = '',
  size = 16,
}: ArrowIconProps) {
  return (
    <svg
      className={className}
      width={size}
      height={size}
      viewBox="0 0 16 16"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M4.5 11.5L11.5 4.5M11.5 4.5H5.75M11.5 4.5V10.25"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="square"
      />
    </svg>
  );
}

export function ArrowDownIcon({
  className = '',
  size = 15,
}: ArrowIconProps) {
  return (
    <svg
      className={className}
      width={size}
      height={size}
      viewBox="0 0 16 16"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M8 2.5V10.5M8 10.5L4.75 7.25M8 10.5L11.25 7.25M3 13.25H13"
        stroke="currentColor"
        strokeWidth="1.65"
        strokeLinecap="square"
      />
    </svg>
  );
}

export function ArrowDownShaftIcon({
  className = '',
  size = 15,
}: ArrowIconProps) {
  return (
    <svg
      className={className}
      width={size}
      height={size}
      viewBox="0 0 16 16"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M8 2.25V10.5M8 10.5L4.75 7.25M8 10.5L11.25 7.25"
        stroke="currentColor"
        strokeWidth="1.65"
        strokeLinecap="square"
      />
    </svg>
  );
}

export function ArrowDownTrayIcon({
  className = '',
  size = 15,
}: ArrowIconProps) {
  return (
    <svg
      className={className}
      width={size}
      height={size}
      viewBox="0 0 16 16"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M3 13.25H13"
        stroke="currentColor"
        strokeWidth="1.65"
        strokeLinecap="square"
      />
    </svg>
  );
}

export function CheckConfirmIcon({
  className = '',
  size = 15,
}: ArrowIconProps) {
  return (
    <svg
      className={className}
      width={size}
      height={size}
      viewBox="0 0 16 16"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M3.5 8.5L6.75 11.75L12.5 4.75"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="square"
      />
    </svg>
  );
}

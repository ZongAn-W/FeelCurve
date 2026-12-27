export function CopyIcon({ size = 12 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 16 16" fill="none" aria-hidden>
      <rect
        x="5.2"
        y="5.2"
        width="8.2"
        height="8.2"
        stroke="currentColor"
        strokeWidth="1.4"
      />
      <path
        d="M10.6 5.1V4.1a1.9 1.9 0 0 0-1.9-1.9H4.1A1.9 1.9 0 0 0 2.2 4.1v4.6a1.9 1.9 0 0 0 1.9 1.9h1"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinecap="square"
      />
    </svg>
  );
}

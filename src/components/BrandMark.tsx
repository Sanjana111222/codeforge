export function BrandMark({ size = 18 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden>
      <path
        d="M5 12 L10 7 M5 12 L10 17 M19 12 L14 7 M19 12 L14 17"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
      <circle cx="12" cy="12" r="1.8" fill="#F5A524" />
    </svg>
  );
}

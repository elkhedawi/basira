export function Logo({ size = 36 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" aria-hidden="true" className="shrink-0">
      <circle cx="24" cy="24" r="21" fill="none" stroke="currentColor" strokeWidth="1.2" opacity="0.3" />
      <path
        d="M6.5 24c5.6-8.6 11.4-13 17.5-13s11.9 4.4 17.5 13c-5.6 8.6-11.4 13-17.5 13S12.1 32.6 6.5 24z"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.7"
      />
      <circle cx="24" cy="24" r="7" fill="none" stroke="var(--gold)" strokeWidth="2" />
      <circle cx="24" cy="24" r="2.2" fill="var(--gold)" />
    </svg>
  );
}

export function Wordmark() {
  return (
    <span className="flex items-center gap-2.5">
      <Logo />
      <span className="leading-tight">
        <span className="block font-kufi text-[19px] font-bold">بَصيرة</span>
        <span className="block text-[10px] tracking-[0.32em] muted">BASIRA</span>
      </span>
    </span>
  );
}

export function LogoMark({ size, className = '' }: { size?: number; className?: string }) {
  return (
    <svg
      viewBox="0 0 32 32"
      width={size || undefined}
      height={size || undefined}
      className={`shrink-0 ${className}`}
      role="img"
      aria-label="STARTUP ARENA"
    >
      <rect width="32" height="32" rx="7" fill="#2B4BFF" />
      <path d="M8 24.5L16 7.5L24 24.5M11.4 18.5H20.6" fill="none" stroke="#FFFFFF" strokeWidth="3.2" />
    </svg>
  );
}

export function Wordmark({ className = '', withMark = true }: { className?: string; withMark?: boolean }) {
  return (
    <span className={`inline-flex items-center gap-[0.4em] ${className}`}>
      {withMark && <LogoMark className="h-[1.05em] w-[1.05em]" />}
      <span className="wordmark">Startup Arena</span>
    </span>
  );
}

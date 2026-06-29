export function Logo({ className = "" }: { className?: string }) {
  return (
    <span className={`inline-flex items-center gap-2 font-bold ${className}`}>
      <svg width="26" height="26" viewBox="0 0 24 24" fill="none" className="shrink-0">
        <defs>
          <linearGradient id="lg" x1="0" y1="0" x2="24" y2="24">
            <stop stopColor="#5e8dff" />
            <stop offset="1" stopColor="#38d0f8" />
          </linearGradient>
        </defs>
        <path
          d="M2.5 14.5l19-7c.8-.3 1.4.6.9 1.3l-5.2 7.2a2 2 0 01-1.2.8L3.2 18.7c-.9.2-1.4-1-0.7-1.6l3.6-3.1-3.6-1.2c-.7-.2-.7-1.2 0-1.3z"
          fill="url(#lg)"
        />
      </svg>
      <span className="font-display text-lg tracking-tight">
        Airfare<span className="text-accent">Compare</span>
      </span>
    </span>
  );
}

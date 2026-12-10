/** Trashform mark: a recycling loop around a leaf. The ring follows `currentColor`. */
export function Logo({ className = 'h-8 w-8' }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
      <path d="M49.62 17.22 A23 23 0 1 1 24.13 10.39" fill="none" stroke="currentColor" strokeWidth="5" strokeLinecap="round" />
      <path d="M20.97 4.62 L30.90 7.92 L25.42 16.84 Z" fill="currentColor" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
      <path d="M20.5 43.5 C19 30 27 20.5 43.5 20.5 C44.5 35 35 44.5 20.5 43.5 Z" fill="rgb(var(--leaf))" />
      <path d="M20.5 43.5 Q29 33 37 27" fill="none" stroke="rgb(var(--paper))" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

/** Mark plus wordmark, as used in the nav. */
export function Wordmark() {
  return (
    <span className="group flex items-center gap-2 text-forest">
      <Logo className="h-8 w-8 transition-transform duration-700 ease-out group-hover:rotate-[360deg]" />
      <span className="font-serif text-[1.65rem] leading-none tracking-tight">trashform</span>
    </span>
  );
}

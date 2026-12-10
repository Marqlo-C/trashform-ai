import type { ReactNode } from 'react';
import { useTheme, type ThemeChoice } from '../lib/theme';

const icon = (d: ReactNode) => (
  <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
    {d}
  </svg>
);

const OPTIONS: { value: ThemeChoice; label: string; icon: ReactNode }[] = [
  {
    value: 'system',
    label: 'System theme',
    icon: icon(<><rect x="3" y="4" width="18" height="12" rx="2" /><path d="M8 20h8M12 16v4" /></>),
  },
  {
    value: 'light',
    label: 'Light theme',
    icon: icon(<><circle cx="12" cy="12" r="4" /><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" /></>),
  },
  {
    value: 'dark',
    label: 'Dark theme',
    icon: icon(<path d="M21 12.8A9 9 0 1111.2 3a7 7 0 009.8 9.8z" />),
  },
];

export function ThemeToggle() {
  const { choice, change } = useTheme();
  const index = OPTIONS.findIndex((o) => o.value === choice);

  return (
    <div role="radiogroup" aria-label="Color theme" className="relative flex rounded-full border border-line bg-card p-0.5">
      <span
        aria-hidden="true"
        className="absolute top-0.5 h-7 w-7 rounded-full bg-sunk shadow-sm transition-transform duration-300 ease-[cubic-bezier(.3,1.4,.5,1)]"
        style={{ transform: `translateX(${index * 28}px)` }}
      />
      {OPTIONS.map((o) => (
        <button
          key={o.value}
          type="button"
          role="radio"
          aria-checked={choice === o.value}
          aria-label={o.label}
          title={o.label}
          onClick={(e) => change(o.value, { x: e.clientX, y: e.clientY })}
          className={`relative z-10 flex h-7 w-7 items-center justify-center rounded-full transition-colors
            ${choice === o.value ? 'text-ink' : 'text-ink-3 hover:text-ink-2'}`}
        >
          {o.icon}
        </button>
      ))}
    </div>
  );
}

import type { Health } from '../lib/types';
import { ThemeToggle } from './ThemeToggle';
import { ScrollProgress } from './ScrollProgress';

const links = [
  { href: '#why', label: 'Why' },
  { href: '#classify', label: 'Identify' },
  { href: '#guide', label: 'Guide' },
  { href: '#play', label: 'Play' },
  { href: '#impact', label: 'Impact' },
];

function StatusDot({ on }: { on: boolean }) {
  return <span className={`inline-block h-1.5 w-1.5 rounded-full ${on ? 'bg-leaf' : 'bg-ink-3/50'}`} />;
}

export function Nav({ health }: { health: Health | null }) {
  return (
    <header className="sticky top-0 z-30 border-b border-line/70 bg-paper/75 backdrop-blur-md">
      <nav className="mx-auto flex h-16 max-w-6xl items-center justify-between px-5 sm:px-8" aria-label="Main">
        <a href="#top" className="flex items-center" aria-label="Trashform home">
          <img src="/logo-wordmark.png" alt="Trashform" className="logo-light h-8 w-auto" />
          <img src="/logo-wordmark-light.png" alt="Trashform" className="logo-dark h-8 w-auto" />
        </a>
        <div className="flex items-center gap-4 lg:gap-6">
          <ul className="hidden items-center gap-5 text-sm text-ink-2 lg:flex">
            {links.map((l) => (
              <li key={l.href}>
                <a href={l.href} className="transition hover:text-ink">{l.label}</a>
              </li>
            ))}
          </ul>
          <div
            className="hidden items-center gap-3 rounded-full border border-line bg-card px-3 py-1 font-mono text-[11px] text-ink-3 md:flex"
            title="Server status"
          >
            {health ? (
              <>
                <span className="flex items-center gap-1.5"><StatusDot on={health.status === 'ok'} />api</span>
                <span className="flex items-center gap-1.5"><StatusDot on={health.claude_enabled} />claude</span>
              </>
            ) : (
              <span className="flex items-center gap-1.5"><StatusDot on={false} />offline</span>
            )}
          </div>
          <ThemeToggle />
          <a
            href="https://github.com/Marqlo-C/trashform-ai"
            className="text-ink-2 transition hover:text-ink"
            aria-label="Source on GitHub"
          >
            <svg viewBox="0 0 16 16" className="h-5 w-5" fill="currentColor" aria-hidden="true">
              <path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.013 8.013 0 0016 8c0-4.42-3.58-8-8-8z" />
            </svg>
          </a>
        </div>
      </nav>
      <ScrollProgress />
    </header>
  );
}

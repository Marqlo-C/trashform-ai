import { useMemo, useState } from 'react';
import { BINS, binById, type BinId } from '../data/bins';
import { GUIDE, searchGuide } from '../data/guide';
import { Reveal, Spotlight } from './Motion';

export function BinGuide() {
  const [query, setQuery] = useState('');
  const [bin, setBin] = useState<BinId | 'all'>('all');

  const items = useMemo(
    () => searchGuide(query).filter((i) => bin === 'all' || i.bin === bin),
    [query, bin],
  );

  return (
    <div>
      <Reveal className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <label className="relative block lg:w-96">
          <span className="sr-only">Search items</span>
          <svg viewBox="0 0 24 24" className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-3" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
            <circle cx="11" cy="11" r="7" /><path d="M20 20l-3.5-3.5" />
          </svg>
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Try “pizza box”, “battery”, “coffee cup”…"
            className="w-full rounded-full border border-line bg-card py-3 pl-11 pr-4 text-sm placeholder:text-ink-3 focus:border-leaf focus:outline-none"
          />
        </label>
        <div className="flex flex-wrap gap-2" role="group" aria-label="Filter by bin">
          <button
            type="button"
            onClick={() => setBin('all')}
            aria-pressed={bin === 'all'}
            className={`rounded-full border px-3 py-1.5 text-xs transition ${bin === 'all' ? 'border-ink bg-ink text-paper' : 'border-line text-ink-2 hover:border-ink-3'}`}
          >
            All {GUIDE.length}
          </button>
          {BINS.map((b) => (
            <button
              key={b.id}
              type="button"
              onClick={() => setBin(bin === b.id ? 'all' : b.id)}
              aria-pressed={bin === b.id}
              className={`flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs transition ${bin === b.id ? b.tone : 'border-line text-ink-2 hover:border-ink-3'}`}
            >
              <span className={`h-2 w-2 rounded-full ${b.dot}`} />
              {b.short}
            </button>
          ))}
        </div>
      </Reveal>

      <ul className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-3" aria-live="polite">
        {items.map((item, i) => {
          const b = binById[item.bin];
          return (
            <li key={item.name} className="pop" style={{ animationDelay: `${Math.min(i, 12) * 25}ms` }}>
              <Spotlight className="h-full rounded-xl border border-line bg-card/90 p-4 transition hover:-translate-y-0.5 hover:border-ink-3/60">
                <div className="flex items-start justify-between gap-3">
                  <p className="font-medium">
                    <span className="mr-2" aria-hidden="true">{item.emoji}</span>
                    {item.name}
                  </p>
                  <span className={`shrink-0 rounded-full border px-2 py-0.5 text-[11px] font-medium ${b.tone}`}>{b.short}</span>
                </div>
                <p className="mt-2 text-sm leading-relaxed text-ink-2">{item.note}</p>
              </Spotlight>
            </li>
          );
        })}
      </ul>
      {items.length === 0 && (
        <p className="mt-8 text-ink-3">
          No match for “{query}”. Try a photo above instead: that’s what the model is for.
        </p>
      )}
      <p className="mt-6 font-mono text-[11px] text-ink-3">typical us curbside rules · always check your city’s guidelines</p>
    </div>
  );
}

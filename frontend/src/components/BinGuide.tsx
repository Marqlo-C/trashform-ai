import { useEffect, useMemo, useRef, useState } from 'react';
import { BINS, binById, type BinId } from '../data/bins';
import { GUIDE, relatedItems, searchGuide, type GuideItem } from '../data/guide';
import { MYTHS } from '../data/myths';
import { Reveal, Spotlight } from './Motion';
import { ItemIcon } from './ItemIcon';

/** Bold the part of `text` that matches the query. */
function Highlight({ text, query }: { text: string; query: string }) {
  const q = query.trim();
  const i = q ? text.toLowerCase().indexOf(q.toLowerCase()) : -1;
  if (i < 0) return <>{text}</>;
  return (
    <>
      {text.slice(0, i)}
      <mark className="rounded-sm bg-leaf/25 text-inherit">{text.slice(i, i + q.length)}</mark>
      {text.slice(i + q.length)}
    </>
  );
}

function ItemCard({
  item, query, open, onToggle, onSearch,
}: { item: GuideItem; query: string; open: boolean; onToggle: () => void; onSearch: (q: string) => void }) {
  const b = binById[item.bin];
  return (
    <Spotlight
      className={`h-full rounded-xl border bg-card/90 transition duration-300 ${open ? 'border-ink-3/60 shadow-lift' : 'border-line hover:-translate-y-0.5 hover:border-ink-3/60'}`}
    >
      <button type="button" onClick={onToggle} aria-expanded={open} className="w-full p-4 text-left">
        <div className="flex items-center justify-between gap-3">
          <p className="flex items-center gap-3 font-medium">
            <ItemIcon name={item.name} icon={item.icon} tone={b.tile} />
            <span><Highlight text={item.name} query={query} /></span>
          </p>
          <span className={`shrink-0 rounded-full border px-2 py-0.5 text-[11px] font-medium ${b.tone}`}>{b.short}</span>
        </div>
        <p className="mt-2 text-sm leading-relaxed text-ink-2">{item.note}</p>
      </button>
      {/* Smooth height animation via grid rows */}
      <div className={`grid transition-[grid-template-rows] duration-300 ease-out ${open ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'}`}>
        <div className="overflow-hidden">
          <div className="space-y-3 border-t border-line px-4 pb-4 pt-3 text-sm">
            {item.mistake && (
              <p className="flex gap-2 text-clay">
                <span aria-hidden="true">✗</span>
                <span><span className="font-medium">Common mistake:</span> {item.mistake}</span>
              </p>
            )}
            <div>
              <p className="label mb-1.5 !text-[10px]">also in {b.short.toLowerCase()}</p>
              <div className="flex flex-wrap gap-1.5">
                {relatedItems(item).map((r) => (
                  <button
                    key={r.name}
                    type="button"
                    tabIndex={open ? 0 : -1}
                    onClick={() => onSearch(r.name)}
                    className="inline-flex items-center gap-1.5 rounded-full border border-line py-0.5 pl-1 pr-2.5 text-xs text-ink-2 transition hover:border-leaf hover:text-ink"
                  >
                    <ItemIcon name={r.name} icon={r.icon} tone={b.tile} size="sm" />
                    {r.name}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </Spotlight>
  );
}

function MythCard({ myth, fact, index }: { myth: string; fact: string; index: number }) {
  const [flipped, setFlipped] = useState(false);
  return (
    <Reveal delay={index * 80} className="[perspective:1200px]">
      <button
        type="button"
        onClick={() => setFlipped((f) => !f)}
        aria-pressed={flipped}
        aria-label={`Myth: ${myth} ${flipped ? `Fact: ${fact}` : 'Click to reveal the fact.'}`}
        className="group relative h-48 w-full text-left [transform-style:preserve-3d] transition-transform duration-700 ease-[cubic-bezier(.3,1.2,.4,1)]"
        style={{ transform: flipped ? 'rotateY(180deg)' : undefined }}
      >
        <span className="absolute inset-0 flex flex-col justify-between rounded-xl border border-line bg-card/90 p-5 [backface-visibility:hidden]">
          <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-clay">myth</span>
          <span className="font-serif text-xl leading-snug">“{myth}”</span>
          <span className="font-mono text-[11px] text-ink-3 transition group-hover:text-ink-2">tap to bust it →</span>
        </span>
        <span className="absolute inset-0 flex flex-col justify-between rounded-xl border border-leaf/50 bg-forest p-5 text-paper [backface-visibility:hidden] [transform:rotateY(180deg)]">
          <span className="font-mono text-[11px] uppercase tracking-[0.14em] opacity-70">fact</span>
          <span className="leading-relaxed">{fact}</span>
          <span className="font-mono text-[11px] opacity-60">tap to flip back</span>
        </span>
      </button>
    </Reveal>
  );
}

export function BinGuide() {
  const [query, setQuery] = useState('');
  const [bin, setBin] = useState<BinId | 'all'>('all');
  const [open, setOpen] = useState<string | null>(null);
  const [showAll, setShowAll] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  // Press "/" anywhere to jump to the search box
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement;
      if (e.key === '/' && t.tagName !== 'INPUT' && t.tagName !== 'TEXTAREA') {
        e.preventDefault();
        inputRef.current?.focus();
        inputRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const items = useMemo(
    () => searchGuide(query).filter((i) => bin === 'all' || i.bin === bin),
    [query, bin],
  );
  const counts = useMemo(
    () => Object.fromEntries(BINS.map((b) => [b.id, GUIDE.filter((i) => i.bin === b.id).length])),
    [],
  );
  const filtering = query.trim() !== '' || bin !== 'all';
  const visible = filtering || showAll ? items : items.slice(0, 12);

  const search = (q: string) => {
    setQuery(q);
    setBin('all');
    setOpen(null);
  };

  const useCamera = () => {
    window.dispatchEvent(new Event('trashform:camera'));
    document.getElementById('classify')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  };

  return (
    <div>
      {/* The five bins, doubling as filters */}
      <Reveal className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5" as="div">
        {BINS.map((b) => {
          const active = bin === b.id;
          return (
            <button
              key={b.id}
              type="button"
              aria-pressed={active}
              onClick={() => { setBin(active ? 'all' : b.id); setOpen(null); }}
              className={`group flex flex-col justify-start rounded-xl border p-4 text-left transition duration-300 hover:-translate-y-0.5
                ${active ? `${b.tone} shadow-lift` : 'border-line bg-card/70 hover:border-ink-3/60'}`}
            >
              <span className="flex items-center justify-between">
                <span className={`h-3 w-3 rounded-full ${b.dot} transition-transform duration-300 group-hover:scale-125`} />
                <span className="font-mono text-[11px] text-ink-3">{counts[b.id]}</span>
              </span>
              <span className={`mt-4 block font-serif text-lg ${active ? '' : 'text-ink'}`}>{b.name}</span>
              <span className={`mt-1 block text-xs leading-relaxed ${active ? 'opacity-80' : 'text-ink-3'}`}>{b.blurb}</span>
            </button>
          );
        })}
      </Reveal>

      <Reveal delay={100} className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <label className="relative block sm:w-[28rem]">
          <span className="sr-only">Search items</span>
          <svg viewBox="0 0 24 24" className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-3" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
            <circle cx="11" cy="11" r="7" /><path d="M20 20l-3.5-3.5" />
          </svg>
          <input
            ref={inputRef}
            type="search"
            value={query}
            onChange={(e) => { setQuery(e.target.value); setOpen(null); }}
            placeholder="Try “pizza box”, “battery”, even “pzza”…"
            className="w-full rounded-full border border-line bg-card py-3 pl-11 pr-12 text-sm placeholder:text-ink-3 focus:border-leaf focus:outline-none"
          />
          <kbd className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 rounded border border-line px-1.5 font-mono text-[10px] text-ink-3">/</kbd>
        </label>
        <p className="font-mono text-[11px] text-ink-3" aria-live="polite">
          {filtering ? `${items.length} of ${GUIDE.length} items` : `${GUIDE.length} items · click one for details`}
        </p>
      </Reveal>

      <ul className="mt-6 grid items-start gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {visible.map((item, i) => (
          <li key={item.name} className="pop" style={{ animationDelay: `${Math.min(i, 12) * 25}ms` }}>
            <ItemCard
              item={item}
              query={query}
              open={open === item.name}
              onToggle={() => setOpen(open === item.name ? null : item.name)}
              onSearch={search}
            />
          </li>
        ))}
      </ul>

      {!filtering && !showAll && items.length > visible.length && (
        <div className="mt-6 text-center">
          <button type="button" className="btn-ghost" onClick={() => setShowAll(true)}>
            Show all {GUIDE.length} items
          </button>
        </div>
      )}

      {items.length === 0 && (
        <div className="mt-6 rounded-xl border border-dashed border-line p-8 text-center">
          <p className="font-serif text-2xl">No match for “{query}”.</p>
          <p className="mt-2 text-ink-2">That’s what the model is for. Point your camera at it.</p>
          <button type="button" className="btn-primary mt-5" onClick={useCamera}>
            Identify it with the camera <span aria-hidden="true">↑</span>
          </button>
        </div>
      )}
      <p className="mt-6 font-mono text-[11px] text-ink-3">typical us curbside rules · always check your city’s guidelines</p>

      {/* Myth busters */}
      <div className="mt-20">
        <Reveal className="mb-6 flex items-end justify-between gap-4">
          <h3 className="font-serif text-3xl font-light">
            Recycling myths, <em className="italic text-forest">busted.</em>
          </h3>
          <span className="hidden font-mono text-[11px] text-ink-3 sm:block">tap a card</span>
        </Reveal>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {MYTHS.map((m, i) => <MythCard key={m.myth} index={i} {...m} />)}
        </div>
      </div>
    </div>
  );
}

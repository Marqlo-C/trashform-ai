import { useState } from 'react';
import { HelpCircle, ScanSearch } from 'lucide-react';
import { MATERIALS } from '../lib/materials';
import { MATERIAL_ICONS } from '../lib/materialIcons';
import { percent } from '../lib/format';
import type { PredictResult } from '../lib/types';
import { ItemIcon } from './ItemIcon';

/** Shown instead of a confident verdict: ask the user to pick, rather than guess wrong. */
export function UncertainBanner({
  result, onPick,
}: { result: PredictResult; onPick: (slug: string) => Promise<void> }) {
  const [showAll, setShowAll] = useState(result.certainty === 'unknown');
  const [busy, setBusy] = useState<string | null>(null);
  const unknown = result.certainty === 'unknown';
  const top = result.alternatives.slice(0, unknown ? 0 : 3);
  const others = MATERIALS.filter((m) => !top.some((t) => t.slug === m.slug));

  const pick = async (slug: string) => {
    setBusy(slug);
    try {
      await onPick(slug);
    } finally {
      setBusy(null);
    }
  };

  const chip = (slug: string, name: string, conf?: number) => (
    <button
      key={slug}
      type="button"
      disabled={busy !== null}
      onClick={() => pick(slug)}
      className="inline-flex items-center gap-2 rounded-full border border-line bg-paper py-1 pl-1 pr-3 text-sm transition hover:border-leaf hover:bg-leaf/10 disabled:opacity-50"
    >
      <ItemIcon name={name} icon={MATERIAL_ICONS[slug]} size="sm" />
      {name}
      {conf !== undefined && <span className="font-mono text-[11px] text-ink-3">{percent(conf)}</span>}
      {busy === slug && <span className="font-mono text-[11px] text-ink-3">…</span>}
    </button>
  );

  return (
    <div role="status" className="mb-6 rounded-xl border border-amber/50 bg-amber/10 p-5">
      <p className="flex items-center gap-2 font-medium text-amber">
        {unknown ? <ScanSearch size={18} aria-hidden="true" /> : <HelpCircle size={18} aria-hidden="true" />}
        {unknown ? 'This doesn’t look like something I know.' : 'I’m not sure about this one.'}
      </p>
      <p className="mt-1 text-sm text-ink-2">
        {unknown
          ? 'The model only knows 10 kinds of waste, and nothing scored well. If it is one of them, pick it below; or try a closer photo of just the item, on a plain background.'
          : 'These looked closest. Pick the right one and I’ll update the result and save it to your impact.'}
      </p>
      {top.length > 0 && <div className="mt-4 flex flex-wrap gap-2">{top.map((a) => chip(a.slug, a.name, a.confidence))}</div>}
      {showAll ? (
        <div className="mt-3 flex flex-wrap gap-2">{others.map((m) => chip(m.slug, m.name))}</div>
      ) : (
        <button type="button" onClick={() => setShowAll(true)} className="mt-3 text-sm text-ink-2 underline decoration-line underline-offset-4 hover:decoration-leaf">
          Something else
        </button>
      )}
    </div>
  );
}

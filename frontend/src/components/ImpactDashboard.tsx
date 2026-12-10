import { useState } from 'react';
import { CATEGORY_INFO, mass, number, relativeTime } from '../lib/format';
import type { Analytics } from '../lib/types';

function Tile({ label, value, hint }: { label: string; value: string; hint: string }) {
  return (
    <div className="bg-card p-5">
      <p className="label !text-[10px]">{label}</p>
      <p className="mt-3 font-serif text-4xl font-light">{value}</p>
      <p className="mt-1 text-xs text-ink-3">{hint}</p>
    </div>
  );
}

export function ImpactDashboard({ analytics, onReset }: { analytics: Analytics | null; onReset: () => void }) {
  const [confirming, setConfirming] = useState(false);

  if (!analytics) {
    return (
      <section id="impact" className="mx-auto max-w-6xl scroll-mt-20 px-5 pb-24 sm:px-8">
        <p className="label mb-3">~/impact</p>
        <h2 className="font-serif text-4xl font-light">Your impact</h2>
        <p className="mt-4 text-ink-3">Start the server to see your stats.</p>
      </section>
    );
  }

  const { summary, breakdowns, achievements, recent, projections } = analytics;
  const materials = Object.entries(breakdowns.by_material);
  const maxCount = Math.max(1, ...materials.map(([, n]) => n));
  const empty = summary.total_items === 0;

  return (
    <section id="impact" className="mx-auto max-w-6xl scroll-mt-20 px-5 pb-24 sm:px-8">
      <div className="mb-10 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="label mb-3">~/impact</p>
          <h2 className="font-serif text-4xl font-light">Your impact, so far</h2>
        </div>
        {!empty && (
          <button
            type="button"
            className="btn-ghost !py-1.5 text-xs"
            onClick={() => (confirming ? (onReset(), setConfirming(false)) : setConfirming(true))}
            onBlur={() => setConfirming(false)}
          >
            {confirming ? 'Click again to clear history' : 'Reset stats'}
          </button>
        )}
      </div>

      <div className="grid gap-px overflow-hidden rounded-xl border border-line bg-line sm:grid-cols-2 lg:grid-cols-4">
        <Tile label="items sorted" value={number(summary.total_items, 0)} hint={`${recent.last_30_days} in the last 30 days`} />
        <Tile label="co₂ kept out" value={mass(summary.total_impact_kg)} hint={`${mass(summary.co2_saved_kg)} saved · ${mass(summary.co2_avoided_kg)} avoided`} />
        <Tile label="miles not driven" value={number(summary.car_miles_equivalent)} hint="equivalent car emissions" />
        <Tile label="on pace for" value={`${number(projections.yearly_items, 0)}`} hint={`items and ${mass(projections.yearly_co2_kg)} CO₂ this year`} />
      </div>

      {empty ? (
        <p className="mt-8 text-ink-3">Identify your first item above and your stats will show up here.</p>
      ) : (
        <div className="mt-8 grid gap-8 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)]">
          <div className="panel p-6">
            <h3 className="font-serif text-xl">By material</h3>
            <ul className="mt-5 space-y-3">
              {materials.map(([name, count]) => (
                <li key={name} className="grid grid-cols-[7rem_1fr_2.5rem] items-center gap-3 text-sm">
                  <span className="truncate text-ink-2">{name}</span>
                  <span className="h-2 overflow-hidden rounded-full bg-sunk">
                    <span className="block h-full rounded-full bg-leaf" style={{ width: `${(count / maxCount) * 100}%` }} />
                  </span>
                  <span className="text-right font-mono text-xs text-ink-3">{count}</span>
                </li>
              ))}
            </ul>

            <h3 className="mt-10 font-serif text-xl">Recent</h3>
            <ul className="mt-4 divide-y divide-line">
              {recent.sessions.slice(0, 6).map((s) => (
                <li key={s.timestamp + s.material} className="flex items-center justify-between gap-4 py-2.5 text-sm">
                  <span>
                    {s.material}
                    <span className="ml-2 text-xs text-ink-3">{CATEGORY_INFO[s.category]?.label ?? s.category}</span>
                  </span>
                  <span className="font-mono text-xs text-ink-3">
                    {mass(s.carbon_saved + s.carbon_avoided)} · {relativeTime(s.timestamp)}
                  </span>
                </li>
              ))}
            </ul>
          </div>

          <div className="panel p-6">
            <h3 className="font-serif text-xl">Achievements</h3>
            <ul className="mt-5 grid grid-cols-2 gap-3">
              {achievements.map((a) => (
                <li
                  key={a.name}
                  className={`rounded-lg border p-3 transition ${a.unlocked ? 'border-leaf/50 bg-leaf/10' : 'border-line opacity-50 grayscale'}`}
                >
                  <span className="text-xl" aria-hidden="true">{a.icon}</span>
                  <p className="mt-1 text-sm font-medium">{a.name}</p>
                  <p className="text-xs text-ink-3">{a.description}</p>
                  <span className="sr-only">{a.unlocked ? 'Unlocked' : 'Locked'}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}
    </section>
  );
}

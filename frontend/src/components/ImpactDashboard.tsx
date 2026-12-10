import { useState } from 'react';
import { CATEGORY_INFO, mass, number, relativeTime } from '../lib/format';
import { Chapter } from './Chapter';
import { CountUp, Reveal } from './Motion';
import { Award, Globe, Recycle, ShieldCheck, Sprout, Target, Trophy, Wind, type LucideIcon } from 'lucide-react';

const ACHIEVEMENT_ICONS: Record<string, LucideIcon> = {
  'First Step': Sprout,
  'Eco Warrior': Recycle,
  'Green Champion': Trophy,
  'Sustainability Master': Globe,
  'Carbon Saver': Wind,
  'Climate Hero': ShieldCheck,
  'Recycling Expert': Target,
};
import type { Analytics, FeedbackSummary } from '../lib/types';

function Tile({ label, value, format, hint }: { label: string; value: number; format: (n: number) => string; hint: string }) {
  return (
    <div className="bg-card p-5">
      <p className="label !text-[10px]">{label}</p>
      <p className="mt-3 font-serif text-4xl font-light tabular-nums"><CountUp value={value} format={format} /></p>
      <p className="mt-1 text-xs text-ink-3">{hint}</p>
    </div>
  );
}

function ModelReport({ feedback }: { feedback: FeedbackSummary | null }) {
  const acc = feedback?.accuracy ?? null;
  const r = 26;
  const circ = 2 * Math.PI * r;
  return (
    <div className="mt-8 border-t border-line pt-6">
      <h3 className="font-serif text-xl">Model report card</h3>
      {!feedback || feedback.total === 0 ? (
        <p className="mt-2 text-sm text-ink-3">
          Answer “Did we get it right?” on a result and you’ll see how accurate the model really is on your trash.
        </p>
      ) : (
        <div className="mt-4 flex items-center gap-5">
          <svg viewBox="0 0 64 64" className="h-20 w-20 shrink-0 -rotate-90" aria-hidden="true">
            <circle cx="32" cy="32" r={r} fill="none" strokeWidth="6" className="stroke-sunk" />
            <circle
              cx="32" cy="32" r={r} fill="none" strokeWidth="6" strokeLinecap="round"
              className="stroke-leaf transition-[stroke-dashoffset] duration-1000"
              strokeDasharray={circ}
              strokeDashoffset={circ * (1 - (acc ?? 0))}
            />
          </svg>
          <div className="text-sm">
            <p className="font-serif text-3xl">{Math.round((acc ?? 0) * 100)}%</p>
            <p className="text-ink-3">right on {feedback.correct} of {feedback.total} rated items</p>
            {feedback.confusions[0] && (
              <p className="mt-1 font-mono text-[11px] text-ink-3">
                most confused: {feedback.confusions[0].predicted} → {feedback.confusions[0].actual} ×{feedback.confusions[0].count}
              </p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export function ImpactDashboard({
  analytics, feedback, onReset,
}: { analytics: Analytics | null; feedback: FeedbackSummary | null; onReset: () => void }) {
  const [confirming, setConfirming] = useState(false);

  if (!analytics) {
    return (
      <Chapter id="impact" n="04" kicker="your impact" title="Your impact, so far">
        <p className="text-ink-3">Start the server to see your stats.</p>
      </Chapter>
    );
  }

  const { summary, breakdowns, achievements, recent, projections } = analytics;
  const materials = Object.entries(breakdowns.by_material);
  const maxCount = Math.max(1, ...materials.map(([, n]) => n));
  const empty = summary.total_items === 0;

  const resetButton = !empty && (
    <button
      type="button"
      className="btn-ghost !py-1.5 text-xs"
      onClick={() => (confirming ? (onReset(), setConfirming(false)) : setConfirming(true))}
      onBlur={() => setConfirming(false)}
    >
      {confirming ? 'Click again to clear history' : 'Reset stats'}
    </button>
  );

  return (
    <Chapter
      id="impact"
      n="04"
      kicker="your impact"
      title={<>Small items. <em className="italic text-forest">Real numbers.</em></>}
      aside={resetButton || 'Every item you identify adds to your running total.'}
    >
      <Reveal>
      <div className="grid gap-px overflow-hidden rounded-xl border border-line bg-line sm:grid-cols-2 lg:grid-cols-4">
        <Tile label="items sorted" value={summary.total_items} format={(n) => number(n, 0)} hint={`${recent.last_30_days} in the last 30 days`} />
        <Tile label="co₂ kept out" value={summary.total_impact_kg} format={mass} hint={`${mass(summary.co2_saved_kg)} saved · ${mass(summary.co2_avoided_kg)} avoided`} />
        <Tile label="miles not driven" value={summary.car_miles_equivalent} format={(n) => number(n)} hint="equivalent car emissions" />
        <Tile label="on pace for" value={projections.yearly_items} format={(n) => number(n, 0)} hint={`items and ${mass(projections.yearly_co2_kg)} CO₂ this year`} />
      </div>
      </Reveal>

      {empty ? (
        <p className="mt-8 text-ink-3">Identify your first item above and your stats will show up here.</p>
      ) : (
        <Reveal delay={150} className="mt-8 grid gap-8 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)]">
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
                  {(() => {
                    const Icon = ACHIEVEMENT_ICONS[a.name] ?? Award;
                    return <Icon size={20} strokeWidth={1.6} aria-hidden="true" className={a.unlocked ? 'text-forest' : 'text-ink-3'} />;
                  })()}
                  <p className="mt-1 text-sm font-medium">{a.name}</p>
                  <p className="text-xs text-ink-3">{a.description}</p>
                  <span className="sr-only">{a.unlocked ? 'Unlocked' : 'Locked'}</span>
                </li>
              ))}
            </ul>
            <ModelReport feedback={feedback} />
          </div>
        </Reveal>
      )}
    </Chapter>
  );
}

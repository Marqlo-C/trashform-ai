import { CATEGORY_INFO, mass, number, percent } from '../lib/format';
import type { PredictResult } from '../lib/types';
import { CountUp, Reveal } from './Motion';
import { FeedbackPrompt } from './FeedbackPrompt';
import { UncertainBanner } from './UncertainBanner';
import { ItemIcon } from './ItemIcon';
import { MATERIAL_ICONS } from '../lib/materialIcons';

function Stat({ label, value, format, sub }: { label: string; value: number; format: (n: number) => string; sub?: string }) {
  return (
    <div className="rounded-lg border border-line bg-paper/60 p-4">
      <p className="label !text-[10px]">{label}</p>
      <p className="mt-2 font-serif text-2xl leading-none tabular-nums"><CountUp value={value} format={format} /></p>
      {sub && <p className="mt-1.5 text-xs text-ink-3">{sub}</p>}
    </div>
  );
}

function SourceTag({ source }: { source: 'claude' | 'fallback' }) {
  return (
    <span className="font-mono text-[10px] text-ink-3">
      {source === 'claude' ? '✦ via claude' : 'offline guidance'}
    </span>
  );
}

export function Results({
  result, preview, onFeedback, onConfirm,
}: { result: PredictResult; preview: string; onFeedback: () => void; onConfirm: (slug: string) => Promise<void> }) {
  const { material, confidence, alternatives, impact, guidance, centers, location } = result;
  const category = CATEGORY_INFO[material.category];

  return (
    <section id="result" className="scroll-mt-20 border-y border-line bg-card/50">
      <div className="mx-auto max-w-6xl px-5 py-16 sm:px-8">
        <p className="label mb-8">~/result</p>
        {result.certainty !== 'confident' && <UncertainBanner result={result} onPick={onConfirm} />}

        <div className="grid gap-8 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
          {/* Identification */}
          <Reveal className="panel overflow-hidden">
            <img src={preview} alt="Analyzed item" className="aspect-[4/3] w-full object-cover" />
            <div className="p-6">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="label !text-[10px]">
                    {result.confirmed ? 'you said' : result.certainty === 'confident' ? 'identified as' : 'best guess'}
                  </p>
                  <h2 className="mt-2 flex items-center gap-3 font-serif text-4xl">
                    <ItemIcon name={material.name} icon={MATERIAL_ICONS[material.slug]} tone="bg-leaf/15 text-forest" />
                    {material.name}
                  </h2>
                </div>
                <span className={`mt-1 shrink-0 rounded-full border px-3 py-1 text-xs font-medium ${category.tone}`}>
                  {category.label}
                </span>
              </div>
              <p className="mt-3 text-ink-2">{category.verdict}.</p>

              <div className="mt-6">
                <div className="flex justify-between font-mono text-xs text-ink-3">
                  <span>confidence</span>
                  <span>{percent(confidence, 1)}</span>
                </div>
                <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-sunk">
                  <div className="h-full rounded-full bg-leaf transition-all duration-700" style={{ width: percent(confidence) }} />
                </div>
                {alternatives.length > 1 && (
                  <ul className="mt-4 space-y-1 font-mono text-xs text-ink-3">
                    {alternatives.slice(1).map((a) => (
                      <li key={a.slug} className="flex justify-between">
                        <span>also considered: {a.name.toLowerCase()}</span>
                        <span>{percent(a.confidence, 1)}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
              {result.certainty === 'confident' && !result.confirmed && (
                <FeedbackPrompt predicted={material} confidence={confidence} onSent={onFeedback} />
              )}
            </div>
          </Reveal>

          <div className={`space-y-8 transition-opacity ${result.certainty === 'unknown' ? 'opacity-60' : ''}`}>
            {/* Impact */}
            <Reveal delay={120}>
              <div className="mb-3 flex items-baseline justify-between">
                <h3 className="font-serif text-2xl">
                  {result.certainty === 'confident' ? 'Your impact' : `If it’s ${material.name.toLowerCase()}`}
                </h3>
                <span className="font-mono text-[11px] text-ink-3">
                  est. {impact.estimated_size} · {mass(impact.estimated_weight_kg)}
                </span>
              </div>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                <Stat label="co₂ kept out" value={impact.total_impact_kg} format={mass} sub="vs. landfill + new material" />
                <Stat label="driving avoided" value={impact.car_miles_equivalent} format={(n) => `${number(n, 2)} mi`} sub="average passenger car" />
                <Stat label="energy saved" value={impact.energy_saved_kwh} format={(n) => `${number(n, 2)} kWh`} />
                <Stat label="water saved" value={impact.water_saved_liters} format={(n) => `${number(n, 0)} L`} sub={impact.tree_absorption_equivalent} />
              </div>
            </Reveal>

            {/* Guidance */}
            <Reveal delay={240} className="panel p-6">
              <div className="mb-4 flex items-center justify-between">
                <h3 className="font-serif text-2xl">What to do</h3>
                <SourceTag source={guidance.source} />
              </div>
              <dl className="space-y-4">
                {[
                  ['Before you toss it', guidance.action],
                  ['Did you know', guidance.tip],
                  ['Pro tip', guidance.best_practice],
                ].map(([title, text]) => (
                  <div key={title} className="grid gap-1 sm:grid-cols-[9rem_1fr] sm:gap-4">
                    <dt className="label pt-0.5">{title}</dt>
                    <dd className="leading-relaxed text-ink-2">{text}</dd>
                  </div>
                ))}
              </dl>
            </Reveal>

            {/* Centers */}
            <Reveal delay={360}>
              <div className="mb-3 flex items-baseline justify-between">
                <h3 className="font-serif text-2xl">Where to take it</h3>
                {location && <span className="font-mono text-[11px] text-ink-3">near {location.label}</span>}
              </div>
              {centers.length === 0 && (
                <p className="rounded-lg border border-dashed border-line p-4 text-sm text-ink-2">
                  Share your location or type a city above to see drop-off spots near you.
                </p>
              )}
              <ul className="grid gap-3 sm:grid-cols-2">
                {centers.map((c) => (
                  <li key={c.name + c.address} className="rounded-lg border border-line bg-paper/60 p-4">
                    <p className="font-medium">{c.name}</p>
                    <a
                      className="mt-1 block text-sm text-ink-2 underline decoration-line underline-offset-4 hover:decoration-leaf"
                      href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${c.name} ${c.address}`)}`}
                      target="_blank"
                      rel="noreferrer"
                    >
                      {c.address}
                    </a>
                    <p className="mt-2 font-mono text-[11px] text-ink-3">
                      {c.hours}{c.phone ? ` · ${c.phone}` : ''}
                    </p>
                    {c.notes && <p className="mt-2 text-sm text-ink-3">{c.notes}</p>}
                  </li>
                ))}
              </ul>
              {centers[0]?.source === 'claude' && (
                <p className="mt-3 text-xs text-ink-3">AI-suggested locations. Call ahead to confirm hours and accepted items.</p>
              )}
            </Reveal>
          </div>
        </div>
      </div>
    </section>
  );
}

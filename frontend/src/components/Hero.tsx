import { Uploader } from './Uploader';
import type { PredictResult } from '../lib/types';

const stats = [
  { value: '10', label: 'material classes' },
  { value: 'MobileNetV2', label: 'vision model' },
  { value: 'Claude', label: 'local guidance' },
];

export function Hero({ onResult }: { onResult: (r: PredictResult, preview: string) => void }) {
  return (
    <section id="top" className="mx-auto grid max-w-6xl gap-12 px-5 pb-20 pt-14 sm:px-8 lg:grid-cols-[1.05fr_1fr] lg:items-center lg:pt-20">
      <div className="animate-rise">
        <p className="label mb-6">~/trashform · whatis --this</p>
        <h1 className="font-serif text-5xl font-light leading-[1.05] tracking-tight sm:text-6xl lg:text-7xl">
          Know where <br className="hidden sm:block" />
          it <em className="italic text-forest">really</em> goes.
        </h1>
        <p className="mt-6 max-w-md text-lg leading-relaxed text-ink-2">
          Snap a photo of anything you’re about to throw away. Trashform identifies the material,
          tells you which bin it belongs in, finds a drop-off near you, and shows the carbon you
          save by getting it right.
        </p>
        <dl className="mt-10 grid max-w-md grid-cols-3 gap-4 border-t border-line pt-6">
          {stats.map((s) => (
            <div key={s.label}>
              <dt className="label !text-[10px]">{s.label}</dt>
              <dd className="mt-1 font-serif text-xl">{s.value}</dd>
            </div>
          ))}
        </dl>
      </div>
      <div id="classify" className="animate-rise scroll-mt-24 [animation-delay:120ms]">
        <Uploader onResult={onResult} />
      </div>
    </section>
  );
}

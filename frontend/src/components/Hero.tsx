import { Uploader } from './Uploader';
import { RiseText } from './Motion';
import type { PredictResult } from '../lib/types';

const stats = [
  { value: '10', label: 'material classes' },
  { value: 'MobileNetV2', label: 'vision model' },
  { value: 'Claude', label: 'local guidance' },
];

export function Hero({ onResult }: { onResult: (r: PredictResult, preview: string) => void }) {
  return (
    <section id="top" className="relative mx-auto grid max-w-6xl gap-12 px-5 pb-16 pt-14 sm:px-8 lg:min-h-[calc(100vh-4rem)] lg:grid-cols-[1.05fr_1fr] lg:items-center lg:pt-8">
      <div>
        <p className="label mb-6 animate-rise">~/trashform · whatis --this</p>
        <h1 className="font-serif text-5xl font-light leading-[1.05] tracking-tight sm:text-6xl lg:text-7xl">
          <RiseText text="Know where" delay={80} />
          <br />
          <RiseText text="it" delay={240} />
          <span className="word-rise">
            <span className="italic text-forest" style={{ ['--delay' as string]: '320ms' }}>really&nbsp;</span>
          </span>
          <RiseText text="goes." delay={400} />
        </h1>
        <p className="mt-6 max-w-md animate-rise text-lg leading-relaxed text-ink-2 [animation-delay:550ms]">
          Snap a photo of anything you’re about to throw away. Trashform identifies the material,
          tells you which bin it belongs in, finds a drop-off near you, and shows the carbon you
          save by getting it right.
        </p>
        <dl className="mt-10 grid max-w-md animate-rise grid-cols-3 gap-4 border-t border-line pt-6 [animation-delay:700ms]">
          {stats.map((s) => (
            <div key={s.label}>
              <dt className="label !text-[10px]">{s.label}</dt>
              <dd className="mt-1 font-serif text-xl">{s.value}</dd>
            </div>
          ))}
        </dl>
      </div>
      <div id="classify" className="animate-rise scroll-mt-24 [animation-delay:300ms]">
        <Uploader onResult={onResult} />
      </div>
      <a
        href="#why"
        className="absolute bottom-6 left-1/2 hidden -translate-x-1/2 flex-col items-center gap-2 font-mono text-[10px] uppercase tracking-[0.2em] text-ink-3 transition hover:text-ink lg:flex"
      >
        scroll
        <span className="block h-8 w-px animate-pulse bg-gradient-to-b from-ink-3 to-transparent" />
      </a>
    </section>
  );
}

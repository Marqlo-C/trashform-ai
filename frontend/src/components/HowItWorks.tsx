import { Chapter } from './Chapter';
import { Reveal, Spotlight } from './Motion';

const steps = [
  {
    title: 'Photograph it',
    body: 'Upload or snap a photo. Images are processed in memory on the server and never stored.',
    tag: 'react · flask',
  },
  {
    title: 'Classify the material',
    body: 'A MobileNetV2 network, fine-tuned on 10 waste categories, predicts what it’s made of.',
    tag: 'tensorflow',
  },
  {
    title: 'Get local guidance',
    body: 'Claude suggests nearby drop-off points and practical, material-specific tips.',
    tag: 'claude api',
  },
  {
    title: 'See the difference',
    body: 'CO₂, energy and water estimates from EPA and Carbon Trust factors, scaled by item size.',
    tag: 'impact model',
  },
];

export function HowItWorks() {
  return (
    <Chapter
      id="how"
      n="05"
      kicker="under the hood"
      title="How it works"
      aside="A computer-vision model and a language model, each doing the part it’s best at."
    >
      <ol className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {steps.map((s, i) => (
          <Reveal as="li" key={s.title} delay={i * 110}>
            <Spotlight className="group h-full rounded-xl border border-line bg-card/90 p-6 transition duration-300 hover:-translate-y-1">
              <div className="flex items-center justify-between">
                <span className="font-mono text-sm text-leaf">{String(i + 1).padStart(2, '0')}</span>
                <span className="font-mono text-[10px] text-ink-3">{s.tag}</span>
              </div>
              <h3 className="mt-8 font-serif text-xl">{s.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-ink-2">{s.body}</p>
              <span className="mt-6 block h-px w-0 bg-leaf transition-all duration-500 group-hover:w-full" />
            </Spotlight>
          </Reveal>
        ))}
      </ol>
    </Chapter>
  );
}

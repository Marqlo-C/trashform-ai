const steps = [
  {
    title: 'Photograph it',
    body: 'Upload or snap a photo. Images are processed in memory on the server, never stored.',
  },
  {
    title: 'Classify the material',
    body: 'A MobileNetV2 network, fine-tuned on 10 waste categories, predicts what it’s made of.',
  },
  {
    title: 'Get local guidance',
    body: 'Claude suggests nearby drop-off points and practical, material-specific tips.',
  },
  {
    title: 'See the difference',
    body: 'We estimate CO₂, energy and water saved, using EPA and Carbon Trust factors.',
  },
];

export function HowItWorks() {
  return (
    <section id="how" className="mx-auto max-w-6xl scroll-mt-20 px-5 py-20 sm:px-8">
      <div className="mb-10 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="label mb-3">~/pipeline</p>
          <h2 className="font-serif text-4xl font-light">How it works</h2>
        </div>
        <p className="max-w-sm text-ink-2">
          A computer-vision model and a language model, each doing the part it’s best at.
        </p>
      </div>
      <ol className="grid gap-px overflow-hidden rounded-xl border border-line bg-line sm:grid-cols-2 lg:grid-cols-4">
        {steps.map((s, i) => (
          <li key={s.title} className="bg-card p-6">
            <span className="font-mono text-sm text-leaf">{String(i + 1).padStart(2, '0')}</span>
            <h3 className="mt-6 font-serif text-xl">{s.title}</h3>
            <p className="mt-2 text-sm leading-relaxed text-ink-2">{s.body}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}

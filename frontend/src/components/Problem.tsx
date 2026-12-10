import { useEffect, useRef, useState } from 'react';

// Words wrapped in *asterisks* are highlighted as they light up.
const PASSAGE =
  'Most of us stand over the bins and *guess.* A greasy pizza box, a coffee cup with a plastic lining, ' +
  'a dead battery. Toss the wrong thing in recycling and it can *contaminate a whole load,* sending ' +
  'all of it to landfill. Toss a battery in the trash and it can *start a fire.* ' +
  'Good intentions aren’t the problem. *Knowing* is.';

// Split on asterisks: every odd segment is highlighted.
const words = PASSAGE.split('*').flatMap((segment, i) =>
  segment.split(' ').filter(Boolean).map((text) => ({ text, hot: i % 2 === 1 })),
);

/** A passage whose words light up one by one as you scroll through it. */
export function Problem() {
  const ref = useRef<HTMLParagraphElement>(null);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) {
      setProgress(1);
      return;
    }
    let raf = 0;
    const update = () => {
      raf = 0;
      const el = ref.current;
      if (!el) return;
      const r = el.getBoundingClientRect();
      const start = innerHeight * 0.85;
      const end = innerHeight * 0.3;
      const p = (start - r.top) / (start - end + r.height * 0.6);
      setProgress(Math.max(0, Math.min(1, p)));
    };
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(update); };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, []);

  const lit = progress * words.length;

  return (
    <section id="why" className="mx-auto max-w-5xl scroll-mt-24 px-5 py-28 sm:px-8 sm:py-40">
      <p className="label mb-8">
        <span className="text-leaf">01</span> / the problem
      </p>
      <p ref={ref} className="font-serif text-3xl font-light leading-[1.3] sm:text-5xl sm:leading-[1.2]">
        {words.map((w, i) => {
          const t = Math.max(0, Math.min(1, lit - i));
          return (
            <span
              key={i}
              className={`transition-colors duration-300 ${w.hot && t > 0.5 ? 'italic text-forest' : ''}`}
              style={{ opacity: 0.14 + t * 0.86 }}
            >
              {w.text}{' '}
            </span>
          );
        })}
      </p>
    </section>
  );
}

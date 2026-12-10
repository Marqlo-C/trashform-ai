import type { ReactNode } from 'react';
import { Reveal } from './Motion';

/** Section heading styled as a numbered chapter in the story. */
export function Chapter({
  id, n, kicker, title, aside, children, className = '',
}: {
  id: string; n: string; kicker: string; title: ReactNode; aside?: ReactNode; children?: ReactNode; className?: string;
}) {
  return (
    <section id={id} className={`mx-auto max-w-6xl scroll-mt-24 px-5 py-24 sm:px-8 ${className}`}>
      <Reveal className="mb-12 grid gap-6 border-t border-line pt-6 md:grid-cols-[10rem_1fr_minmax(0,20rem)] md:items-end">
        <span className="whitespace-nowrap font-mono text-sm text-leaf">
          {n}
          <span className="ml-2 text-ink-3">/ {kicker}</span>
        </span>
        <h2 className="font-serif text-4xl font-light leading-tight sm:text-5xl">{title}</h2>
        {aside && <p className="text-ink-2 md:pb-1.5">{aside}</p>}
      </Reveal>
      {children}
    </section>
  );
}

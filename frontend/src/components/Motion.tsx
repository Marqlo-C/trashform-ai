import { useRef, type CSSProperties, type ElementType, type PointerEvent, type ReactNode } from 'react';
import { useInView } from '../hooks/useInView';
import { useCountUp } from '../hooks/useCountUp';

/** Fades, lifts and un-blurs its children the first time they scroll into view. */
export function Reveal({
  children, delay = 0, as: Tag = 'div', className = '',
}: { children: ReactNode; delay?: number; as?: ElementType; className?: string }) {
  const { ref, inView } = useInView<HTMLDivElement>();
  return (
    <Tag ref={ref} data-shown={inView} className={`reveal ${className}`} style={{ '--delay': `${delay}ms` } as CSSProperties}>
      {children}
    </Tag>
  );
}

/** Splits text into words that slide up one after another. */
export function RiseText({ text, delay = 0, step = 70 }: { text: string; delay?: number; step?: number }) {
  return (
    <>
      {text.split(' ').map((word, i) => (
        <span key={i} className="word-rise">
          <span style={{ '--delay': `${delay + i * step}ms` } as CSSProperties}>{word}&nbsp;</span>
        </span>
      ))}
    </>
  );
}

/** A number that counts up when it first becomes visible. */
export function CountUp({ value, format }: { value: number; format: (n: number) => string }) {
  const { ref, inView } = useInView<HTMLSpanElement>(0.4);
  const shown = useCountUp(value, inView);
  return <span ref={ref}>{format(shown)}</span>;
}

/** Card with a soft glow that follows the cursor. */
export function Spotlight({ children, className = '' }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const onMove = (e: PointerEvent) => {
    const el = ref.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    el.style.setProperty('--mx', `${e.clientX - r.left}px`);
    el.style.setProperty('--my', `${e.clientY - r.top}px`);
  };
  return (
    <div ref={ref} onPointerMove={onMove} className={`spotlight ${className}`}>
      {children}
    </div>
  );
}

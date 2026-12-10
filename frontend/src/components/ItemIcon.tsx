import type { LucideIcon } from 'lucide-react';

const SIZES = {
  sm: { box: 'h-5 w-5 rounded-md', icon: 12, text: 'text-[9px]' },
  md: { box: 'h-9 w-9 rounded-lg', icon: 18, text: 'text-sm' },
  xl: { box: 'h-24 w-24 rounded-3xl', icon: 44, text: 'text-3xl' },
};

function monogram(name: string) {
  const words = name.replace(/\(.*?\)/g, '').trim().split(/\s+/);
  return (words[0][0] + (words[1]?.[0] ?? words[0][1] ?? '')).toUpperCase().slice(0, 1) +
    (words[1]?.[0] ?? words[0][1] ?? '').toLowerCase();
}

/** A line icon in a tinted tile, or serif initials when the item has no icon. */
export function ItemIcon({
  name, icon: Icon, tone = 'bg-sunk text-ink-2', size = 'md', className = '',
}: { name: string; icon?: LucideIcon; tone?: string; size?: keyof typeof SIZES; className?: string }) {
  const s = SIZES[size];
  return (
    <span aria-hidden="true" className={`inline-flex shrink-0 items-center justify-center ${s.box} ${tone} ${className}`}>
      {Icon ? <Icon size={s.icon} strokeWidth={size === 'xl' ? 1.25 : 1.75} /> : <span className={`font-serif ${s.text}`}>{monogram(name)}</span>}
    </span>
  );
}

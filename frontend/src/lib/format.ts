import type { Category } from './types';

export const CATEGORY_INFO: Record<Category, { label: string; verdict: string; tone: string }> = {
  recyclable: { label: 'Recyclable', verdict: 'Goes in the recycling bin', tone: 'text-forest bg-leaf/15 border-leaf/40' },
  compostable: { label: 'Compostable', verdict: 'Goes in the green / compost bin', tone: 'text-forest bg-leaf/15 border-leaf/40' },
  donation: { label: 'Donate or reuse', verdict: 'Give it a second life before it’s waste', tone: 'text-amber bg-amber/10 border-amber/40' },
  hazardous: { label: 'Hazardous', verdict: 'Needs a special drop-off, never the trash', tone: 'text-clay bg-clay/10 border-clay/40' },
  landfill: { label: 'Landfill', verdict: 'Goes in the trash bin', tone: 'text-ink-2 bg-sunk border-line' },
};

export const percent = (value: number, digits = 0) => `${(value * 100).toFixed(digits)}%`;

/** Show small masses in grams, larger ones in kilograms. */
export function mass(kg: number): string {
  if (kg < 1) return `${Math.round(kg * 1000)} g`;
  return `${kg.toFixed(kg < 10 ? 2 : 1)} kg`;
}

export function number(n: number, digits = 1): string {
  return n.toLocaleString(undefined, { maximumFractionDigits: digits });
}

export function relativeTime(iso: string, now = new Date()): string {
  const seconds = Math.round((now.getTime() - new Date(iso).getTime()) / 1000);
  if (seconds < 60) return 'just now';
  const minutes = Math.round(seconds / 60);
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.round(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  return `${Math.round(hours / 24)}d ago`;
}

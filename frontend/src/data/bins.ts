export type BinId = 'recycle' | 'compost' | 'landfill' | 'dropoff' | 'donate';

export interface Bin {
  id: BinId;
  name: string;
  short: string;
  /** What generally belongs in this bin */
  blurb: string;
  /** Tailwind classes for the bin's color treatment */
  tone: string;
  dot: string;
  /** Icon tile background + icon color */
  tile: string;
}

export const BINS: Bin[] = [
  { id: 'recycle', name: 'Recycling', short: 'Recycle', blurb: 'Clean, dry paper, cardboard, metal, glass and rigid plastic.', tone: 'border-sky/50 bg-sky/10 text-sky', dot: 'bg-sky' , tile: 'bg-sky/10 text-sky' },
  { id: 'compost', name: 'Compost', short: 'Compost', blurb: 'Food scraps, yard waste and food-soiled paper.', tone: 'border-leaf/50 bg-leaf/10 text-forest', dot: 'bg-leaf' , tile: 'bg-leaf/15 text-forest' },
  { id: 'landfill', name: 'Trash', short: 'Trash', blurb: 'Mixed materials and anything too dirty or small to sort.', tone: 'border-ink-3/40 bg-sunk text-ink-2', dot: 'bg-ink-3' , tile: 'bg-sunk text-ink-2' },
  { id: 'dropoff', name: 'Special drop-off', short: 'Drop-off', blurb: 'Batteries, electronics and hazardous stuff. Never in a bin.', tone: 'border-clay/50 bg-clay/10 text-clay', dot: 'bg-clay' , tile: 'bg-clay/10 text-clay' },
  { id: 'donate', name: 'Donate or reuse', short: 'Donate', blurb: 'Anything still usable: clothes, books, furniture, toys.', tone: 'border-amber/50 bg-amber/10 text-amber', dot: 'bg-amber' , tile: 'bg-amber/10 text-amber' },
];

export const binById = Object.fromEntries(BINS.map((b) => [b.id, b])) as Record<BinId, Bin>;

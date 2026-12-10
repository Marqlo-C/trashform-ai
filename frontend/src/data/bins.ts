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
  { id: 'recycle', name: 'Recycling', short: 'Recycle', blurb: 'Clean, dry paper, cardboard, metal, glass and rigid plastic.', tone: 'border-sky/50 bg-sky/10 text-sky', dot: 'bg-sky' , tile: 'bg-sky/15 text-sky ring-1 ring-inset ring-sky/35' },
  { id: 'compost', name: 'Compost', short: 'Compost', blurb: 'Food scraps, yard waste and food-soiled paper.', tone: 'border-leaf/50 bg-leaf/10 text-forest', dot: 'bg-leaf' , tile: 'bg-leaf/20 text-forest ring-1 ring-inset ring-leaf/45' },
  { id: 'landfill', name: 'Trash', short: 'Trash', blurb: 'Mixed materials and anything too dirty or small to sort.', tone: 'border-ink-3/40 bg-sunk text-ink-2', dot: 'bg-ink-3' , tile: 'bg-ink-3/15 text-ink-2 ring-1 ring-inset ring-ink-3/35' },
  { id: 'dropoff', name: 'Special drop-off', short: 'Drop-off', blurb: 'Batteries, electronics and hazardous stuff. Never in a bin.', tone: 'border-clay/50 bg-clay/10 text-clay', dot: 'bg-clay' , tile: 'bg-clay/15 text-clay ring-1 ring-inset ring-clay/40' },
  { id: 'donate', name: 'Donate or reuse', short: 'Donate', blurb: 'Anything still usable: clothes, books, furniture, toys.', tone: 'border-amber/50 bg-amber/10 text-amber', dot: 'bg-amber' , tile: 'bg-amber/15 text-amber ring-1 ring-inset ring-amber/40' },
];

export const binById = Object.fromEntries(BINS.map((b) => [b.id, b])) as Record<BinId, Bin>;

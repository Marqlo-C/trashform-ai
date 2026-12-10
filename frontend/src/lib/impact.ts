import type { MaterialInfo } from './materials';
import type { Impact } from './types';

// Average passenger car: 0.404 kg CO2 per mile (EPA).
const CAR_KG_CO2_PER_MILE = 0.404;
// A mature tree absorbs roughly 22 kg CO2 per year.
const TREE_KG_CO2_PER_YEAR = 22;
// Average energy to produce 1 kg of material from virgin inputs.
const PRODUCTION_KWH_PER_KG = 8.5;
// Share of production energy saved by recycling, in percent.
const ENERGY_SAVINGS_PCT: Record<string, number> = { metal: 74, plastic: 88, glass: 30, paper: 60, cardboard: 24 };
// Water used to produce 1 kg of virgin material, in liters.
const WATER_L_PER_KG: Record<string, number> = { metal: 280, plastic: 185, glass: 120, paper: 60, cardboard: 50 };

const SMALL_ITEMS = new Set(['battery', 'paper']);
const VARIABLE_ITEMS = new Set(['cardboard', 'plastic']);

const round = (n: number, digits: number) => Math.round(n * 10 ** digits) / 10 ** digits;

/** Rough small/medium/large guess from photo resolution and material type. */
export function estimateSize(width: number, height: number, slug: string): Impact['estimated_size'] {
  const pixels = width * height;
  const [small, medium] = SMALL_ITEMS.has(slug)
    ? [50_000, 200_000]
    : VARIABLE_ITEMS.has(slug)
      ? [80_000, 300_000]
      : [100_000, 250_000];
  return pixels < small ? 'small' : pixels < medium ? 'medium' : 'large';
}

export function formatTreeTime(days: number): string {
  if (days >= 365) return `${(days / 365).toFixed(1)} tree-years`;
  if (days >= 30) return `${(days / 30).toFixed(1)} tree-months`;
  if (days >= 7) return `${(days / 7).toFixed(1)} tree-weeks`;
  const whole = Math.round(days);
  return whole === 1 ? '1 tree-day' : `${whole} tree-days`;
}

export function calculateImpact(m: MaterialInfo, size: Impact['estimated_size'] = 'medium'): Impact {
  const weight = m.typicalWeightKg * (m.sizeMultipliers[size] ?? 1);
  const saved = m.carbonPerKg.saved * weight;
  const avoided = m.carbonPerKg.landfill * weight;
  const total = saved + avoided;
  const key = m.name.toLowerCase();
  return {
    estimated_size: size,
    estimated_weight_kg: round(weight, 3),
    co2_saved_kg: round(saved, 3),
    co2_avoided_kg: round(avoided, 3),
    total_impact_kg: round(total, 3),
    car_miles_equivalent: round(total / CAR_KG_CO2_PER_MILE, 2),
    tree_absorption_equivalent: formatTreeTime((total / TREE_KG_CO2_PER_YEAR) * 365),
    energy_saved_kwh: round(((weight * (ENERGY_SAVINGS_PCT[key] ?? 40)) / 100) * PRODUCTION_KWH_PER_KG, 2),
    water_saved_liters: Math.round(weight * (WATER_L_PER_KG[key] ?? 100)),
  };
}

import catalogue from '../../../shared/materials.json';
import type { Category, Material } from './types';

export interface MaterialInfo {
  slug: string;
  modelClass: string;
  name: string;
  category: Category;
  refundPotential: string;
  carbonPerKg: { saved: number; landfill: number };
  typicalWeightKg: number;
  sizeMultipliers: Record<'small' | 'medium' | 'large', number>;
}

/** The model's 10 classes, in output order. Shared with the Python API via shared/materials.json. */
export const MATERIALS = catalogue.materials as MaterialInfo[];
export const MATERIAL_BY_SLUG = Object.fromEntries(MATERIALS.map((m) => [m.slug, m])) as Record<string, MaterialInfo>;

export function toMaterial(m: MaterialInfo): Material {
  return { slug: m.slug, name: m.name, icon: '', category: m.category, refund_potential: m.refundPotential };
}

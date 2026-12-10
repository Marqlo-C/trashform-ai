export type Category = 'recyclable' | 'compostable' | 'donation' | 'hazardous' | 'landfill';

export interface Material {
  slug: string;
  name: string;
  icon: string;
  category: Category;
  refund_potential: string;
}

export interface Impact {
  estimated_size: 'small' | 'medium' | 'large';
  estimated_weight_kg: number;
  co2_saved_kg: number;
  co2_avoided_kg: number;
  total_impact_kg: number;
  car_miles_equivalent: number;
  tree_absorption_equivalent: string;
  energy_saved_kwh: number;
  water_saved_liters: number;
}

export interface Guidance {
  tip: string;
  action: string;
  best_practice: string;
  source: 'claude' | 'fallback';
}

export interface Center {
  name: string;
  address: string;
  phone: string | null;
  hours: string;
  materials: string[];
  notes: string;
  source: 'claude' | 'fallback';
}

export interface Location {
  city: string;
  region: string;
  lat: number | null;
  lng: number | null;
  label: string;
}

export interface PredictResult {
  /** How much to trust the top answer (see lib/confidence.ts) */
  certainty: 'confident' | 'unsure' | 'unknown';
  /** What the model said, before any correction */
  predicted: string;
  /** True once the user picked the material themselves */
  confirmed: boolean;
  /** Kept so a correction can rebuild the result without re-running the model */
  imageSize?: { width: number; height: number };
  place?: Place;
  material: Material;
  confidence: number;
  alternatives: { slug: string; name: string; confidence: number }[];
  impact: Impact;
  guidance: Guidance;
  centers: Center[];
  location: Location | null;
}

export interface Health {
  /** Whether the Python API answered */
  api: boolean;
  claude_enabled: boolean;
}

export interface Achievement {
  name: string;
  icon: string;
  description: string;
  unlocked: boolean;
}

export interface Session {
  timestamp: string;
  material: string;
  category: Category;
  estimated_size: string;
  carbon_saved: number;
  carbon_avoided: number;
  location: string;
}

export interface Analytics {
  summary: {
    total_items: number;
    co2_saved_kg: number;
    co2_avoided_kg: number;
    total_impact_kg: number;
    car_miles_equivalent: number;
    trees_equivalent: number;
  };
  recent: { last_30_days: number; sessions: Session[] };
  breakdowns: {
    by_category: Record<string, number>;
    by_material: Record<string, number>;
    by_month: Record<string, number>;
  };
  achievements: Achievement[];
  projections: { yearly_items: number; yearly_co2_kg: number };
}

export interface ClassifyResult {
  material: Material;
  confidence: number;
  /** 0-1 visual detail in the frame; near 0 means a blank or covered view */
  detail?: number;
  alternatives: { slug: string; name: string; confidence: number }[];
}

export interface FeedbackSummary {
  total: number;
  correct: number;
  accuracy: number | null;
  confusions: { predicted: string; actual: string; count: number }[];
}

export interface Place {
  city?: string;
  region?: string;
  lat?: number;
  lng?: number;
}

import tips from '../../../shared/tips.json';
import { calculateImpact, estimateSize } from './impact';
import { MATERIALS, MATERIAL_BY_SLUG, toMaterial } from './materials';
import { classifyPixels, type PixelSource } from './model';
import { assess } from './confidence';
import * as store from './store';
import type { Analytics, Center, ClassifyResult, FeedbackSummary, Guidance, Health, Location, Material, Place, PredictResult } from './types';

export type { Place };

export class ApiError extends Error {
  constructor(message: string, public status: number) {
    super(message);
  }
}

interface Advice {
  guidance: Guidance;
  centers: Center[];
  location: Location | null;
}

function rank({ probs, detail }: { probs: number[]; detail: number }): ClassifyResult {
  const ranked = probs.map((p, i) => ({ m: MATERIALS[i], p })).sort((a, b) => b.p - a.p);
  return {
    material: toMaterial(ranked[0].m),
    confidence: Math.round(ranked[0].p * 10000) / 10000,
    detail,
    alternatives: ranked.slice(0, 3).map(({ m, p }) => ({ slug: m.slug, name: m.name, confidence: Math.round(p * 10000) / 10000 })),
  };
}

/** Guidance when the API is unreachable: the same built-in tips the server falls back to. */
function offlineAdvice(slug: string, place: Place): Advice {
  const t = (tips.byMaterial as Record<string, Omit<Guidance, 'source'>>)[slug] ?? tips.generic;
  const label = [place.city, place.region].filter(Boolean).join(', ');
  return {
    guidance: { ...t, source: 'fallback' },
    centers: [],
    location: label ? { city: place.city ?? '', region: place.region ?? '', lat: place.lat ?? null, lng: place.lng ?? null, label } : null,
  };
}

async function advise(slug: string, place: Place): Promise<Advice> {
  try {
    const res = await fetch('/api/advise', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ material: slug, ...place }),
    });
    if (!res.ok) throw new Error(String(res.status));
    return (await res.json()) as Advice;
  } catch {
    return offlineAdvice(slug, place);
  }
}

async function decode(file: File): Promise<ImageBitmap> {
  try {
    return await createImageBitmap(file);
  } catch {
    throw new ApiError('That file couldn’t be read as an image. Try a JPG or PNG.', 400);
  }
}

async function build(
  result: Pick<ClassifyResult, 'confidence' | 'alternatives' | 'detail'>,
  slug: string,
  size: { width: number; height: number },
  place: Place,
) {
  const info = MATERIAL_BY_SLUG[slug];
  const impact = calculateImpact(info, estimateSize(size.width, size.height, slug));
  const advice = await advise(slug, place);
  return { material: toMaterial(info), confidence: result.confidence, alternatives: result.alternatives, detail: result.detail, impact, ...advice };
}

function record(r: { material: Material; impact: PredictResult['impact']; location: Location | null }) {
  const info = MATERIAL_BY_SLUG[r.material.slug];
  store.recordItem(info.name, info.category, r.impact, r.location?.label ?? '');
}

export const api = {
  /** Is the Python API up, and is Claude configured? Classification never needs it. */
  health: async (): Promise<Health> => {
    try {
      const res = await fetch('/api/health');
      const body = await res.json();
      return { api: res.ok, claude_enabled: Boolean(body.claude_enabled) };
    } catch {
      return { api: false, claude_enabled: false };
    }
  },

  /**
   * Classify in the browser, estimate impact, then ask the API for local guidance.
   * Confident results go straight into your stats; unsure ones wait for confirm().
   */
  predict: async (file: File, place: Place = {}): Promise<PredictResult> => {
    const bitmap = await decode(file);
    const { width, height } = bitmap;
    let result: ClassifyResult;
    try {
      result = rank(await classifyPixels(bitmap));
    } catch {
      throw new ApiError('The recognition model didn’t load. Check your connection and try again.', 0);
    } finally {
      bitmap.close?.();
    }
    const certainty = assess(result);
    const sized = { width, height };
    const full = await build(result, result.material.slug, sized, place);
    if (certainty === 'confident') record(full);
    return { ...full, certainty, predicted: result.material.slug, confirmed: false, imageSize: sized, place };
  },

  /**
   * The user said what it actually is: rebuild the result for that material,
   * save it to their stats, and log the correction as feedback.
   */
  confirm: async (previous: PredictResult, slug: string): Promise<PredictResult> => {
    const full = await build(previous, slug, previous.imageSize ?? { width: 400, height: 300 }, previous.place ?? {});
    record(full);
    store.addFeedback(previous.predicted, slug, previous.alternatives[0]?.confidence ?? previous.confidence);
    return { ...previous, ...full, certainty: 'confident', confirmed: true };
  },

  /** Fast path for the live camera: reads pixels straight from the video element. */
  classify: async (source: PixelSource): Promise<ClassifyResult> => rank(await classifyPixels(source)),

  materials: async (): Promise<Material[]> => MATERIALS.map(toMaterial),
  analytics: async (): Promise<Analytics> => store.summary(),
  resetAnalytics: async (): Promise<void> => store.resetAll(),
  feedback: async (): Promise<FeedbackSummary> => store.feedbackSummary(),
  sendFeedback: async (predicted: string, actual: string, confidence: number): Promise<FeedbackSummary> => {
    store.addFeedback(predicted, actual, confidence);
    return store.feedbackSummary();
  },
};

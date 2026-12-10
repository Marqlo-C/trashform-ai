import type { Analytics, ClassifyResult, FeedbackSummary, Health, Material, PredictResult } from './types';

export class ApiError extends Error {
  constructor(message: string, public status: number) {
    super(message);
  }
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  let res: Response;
  try {
    res = await fetch(path, init);
  } catch {
    throw new ApiError('Can’t reach the Trashform server. Is it running?', 0);
  }
  if (res.status === 204) return undefined as T;
  const body = await res.json().catch(() => ({}));
  if (!res.ok) throw new ApiError(body.error ?? `Request failed (${res.status})`, res.status);
  return body as T;
}

export const api = {
  health: () => request<Health>('/api/health'),
  analytics: () => request<Analytics>('/api/analytics'),
  resetAnalytics: () => request<void>('/api/analytics', { method: 'DELETE' }),
  predict: (image: File, place: { city?: string; region?: string; lat?: number; lng?: number } = {}) => {
    const form = new FormData();
    form.append('image', image);
    if (place.city) form.append('location', place.city);
    if (place.region) form.append('region', place.region);
    if (place.lat !== undefined && place.lng !== undefined) {
      form.append('lat', String(place.lat));
      form.append('lng', String(place.lng));
    }
    return request<PredictResult>('/api/predict', { method: 'POST', body: form });
  },
  classify: (image: Blob, signal?: AbortSignal) => {
    const form = new FormData();
    form.append('image', image, 'frame.jpg');
    return request<ClassifyResult>('/api/classify', { method: 'POST', body: form, signal });
  },
  materials: () => request<Material[]>('/api/materials'),
  feedback: () => request<FeedbackSummary>('/api/feedback'),
  sendFeedback: (predicted: string, actual: string, confidence: number) =>
    request<FeedbackSummary>('/api/feedback', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ predicted, actual, confidence }),
    }),
};

import type { Analytics, Health, PredictResult } from './types';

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
  predict: (image: File, location: string) => {
    const form = new FormData();
    form.append('image', image);
    if (location) form.append('location', location);
    return request<PredictResult>('/api/predict', { method: 'POST', body: form });
  },
};

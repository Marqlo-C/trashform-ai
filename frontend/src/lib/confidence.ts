import type { ClassifyResult } from './types';

/**
 * How much to trust a prediction. The model always spreads 100% across its
 * 10 classes, even for a face or a wall, so a low or split score is the only
 * signal that it's out of its depth.
 *
 * - confident: clear winner
 * - unsure:    plausible, but close to the runner-up; ask the user to pick
 * - unknown:   nothing scores well, or the frame is nearly empty
 */
export type Certainty = 'confident' | 'unsure' | 'unknown';

// Tuned for this model, which is overconfident: real items typically score ~99%,
// while things it was never trained on (blank walls, faces) can still reach 80-95%.
export const CONFIDENT_AT = 0.9;
export const CLEAR_MARGIN = 0.3;
export const UNKNOWN_BELOW = 0.5;
// Below this much pixel variation the frame is essentially empty (a wall, a covered lens).
export const MIN_DETAIL = 0.06;

export function assess(result: Pick<ClassifyResult, 'confidence' | 'alternatives'> & { detail?: number }): Certainty {
  if (result.detail !== undefined && result.detail < MIN_DETAIL) return 'unknown';
  const top = result.confidence;
  const second = result.alternatives[1]?.confidence ?? 0;
  if (top < UNKNOWN_BELOW) return 'unknown';
  if (top >= CONFIDENT_AT && top - second >= CLEAR_MARGIN) return 'confident';
  return 'unsure';
}

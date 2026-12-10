import { assess } from '../confidence';

const r = (...probs: number[]) => ({
  confidence: probs[0],
  alternatives: probs.map((confidence, i) => ({ slug: `m${i}`, name: `M${i}`, confidence })),
});

describe('assess', () => {
  it('trusts a clear winner', () => expect(assess(r(0.9, 0.05))).toBe('confident'));
  it('is unsure when the top two are close', () => expect(assess(r(0.62, 0.35))).toBe('unsure'));
  it('is unsure below the confident bar, even with a clear lead', () => expect(assess(r(0.85, 0.05))).toBe('unsure'));
  it('flags things that match nothing well', () => expect(assess(r(0.45, 0.3))).toBe('unknown'));
  it('flags nearly empty frames regardless of score', () =>
    expect(assess({ ...r(0.99, 0.01), detail: 0.02 })).toBe('unknown'));
});

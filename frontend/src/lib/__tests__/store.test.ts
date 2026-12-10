import { calculateImpact } from '../impact';
import { MATERIAL_BY_SLUG } from '../materials';
import * as store from '../store';

const glass = calculateImpact(MATERIAL_BY_SLUG.glass);

beforeEach(() => localStorage.clear());

describe('local stats', () => {
  it('starts empty', () => {
    const s = store.summary();
    expect(s.summary.total_items).toBe(0);
    expect(s.projections).toEqual({ yearly_items: 0, yearly_co2_kg: 0 });
    expect(s.achievements.some((a) => a.unlocked)).toBe(false);
  });

  it('records items and breaks them down', () => {
    store.recordItem('Glass', 'recyclable', glass, 'Davis, California');
    store.recordItem('Metal', 'recyclable', glass, 'Davis, California');
    const s = store.summary();
    expect(s.summary.total_items).toBe(2);
    expect(s.breakdowns.by_material).toEqual({ Glass: 1, Metal: 1 });
    expect(s.breakdowns.by_category).toEqual({ recyclable: 2 });
    expect(s.achievements.find((a) => a.name === 'First Step')!.unlocked).toBe(true);
  });

  it('only counts the last 30 days as recent', () => {
    const now = new Date('2026-06-01T12:00:00Z');
    store.recordItem('Glass', 'recyclable', glass, '', new Date('2026-04-01T12:00:00Z'));
    store.recordItem('Glass', 'recyclable', glass, '', new Date('2026-05-30T12:00:00Z'));
    expect(store.summary(now).recent.last_30_days).toBe(1);
  });

  it('survives corrupt storage', () => {
    localStorage.setItem('trashform-stats-v1', '{not json');
    expect(store.summary().summary.total_items).toBe(0);
  });

  it('summarizes feedback and resets', () => {
    store.addFeedback('plastic', 'plastic', 0.9);
    store.addFeedback('plastic', 'glass', 0.6);
    store.addFeedback('plastic', 'glass', 0.5);
    expect(store.feedbackSummary()).toEqual({
      total: 3, correct: 1, accuracy: 0.3333, confusions: [{ predicted: 'plastic', actual: 'glass', count: 2 }],
    });
    store.resetAll();
    expect(store.feedbackSummary().total).toBe(0);
  });
});

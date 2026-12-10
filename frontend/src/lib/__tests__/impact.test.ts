import { calculateImpact, estimateSize, formatTreeTime } from '../impact';
import { MATERIALS, MATERIAL_BY_SLUG } from '../materials';

describe('impact model', () => {
  it.each(MATERIALS.map((m) => [m.slug, m] as const))('%s: totals add up', (_, m) => {
    const impact = calculateImpact(m);
    expect(impact.total_impact_kg).toBeCloseTo(impact.co2_saved_kg + impact.co2_avoided_kg, 2);
    expect(impact.estimated_weight_kg).toBeGreaterThan(0);
  });

  it('matches the known values for a medium plastic bottle', () => {
    // 30 g bottle: 1.76 kg/kg saved + 3.14 kg/kg avoided (same numbers the Python version produced)
    const impact = calculateImpact(MATERIAL_BY_SLUG.plastic, 'medium');
    expect(impact.estimated_weight_kg).toBe(0.03);
    expect(impact.co2_saved_kg).toBeCloseTo(0.053, 3);
    expect(impact.co2_avoided_kg).toBeCloseTo(0.094, 3);
  });

  it('scales with size', () => {
    const small = calculateImpact(MATERIAL_BY_SLUG.cardboard, 'small');
    const large = calculateImpact(MATERIAL_BY_SLUG.cardboard, 'large');
    expect(large.total_impact_kg).toBeGreaterThan(small.total_impact_kg);
  });

  it('estimates size from resolution, per material', () => {
    expect(estimateSize(200, 200, 'glass')).toBe('small');
    expect(estimateSize(400, 300, 'glass')).toBe('medium');
    expect(estimateSize(1200, 900, 'glass')).toBe('large');
    expect(estimateSize(260, 260, 'battery')).toBe('medium');
    expect(estimateSize(260, 260, 'cardboard')).toBe('small');
  });

  it.each([[1.2, '1 tree-day'], [3, '3 tree-days'], [14, '2.0 tree-weeks'], [60, '2.0 tree-months'], [730, '2.0 tree-years']])(
    'formats %s days as %s', (days, text) => expect(formatTreeTime(days)).toBe(text),
  );
});

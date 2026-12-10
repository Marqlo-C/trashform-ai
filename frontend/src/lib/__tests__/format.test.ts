import { mass, percent, relativeTime } from '../format';

describe('format helpers', () => {
  it('shows small masses in grams and larger ones in kilograms', () => {
    expect(mass(0.147)).toBe('147 g');
    expect(mass(2.5)).toBe('2.50 kg');
    expect(mass(42.31)).toBe('42.3 kg');
  });

  it('formats percentages', () => {
    expect(percent(0.9134, 1)).toBe('91.3%');
  });

  it('describes relative time', () => {
    const now = new Date('2026-01-01T12:00:00Z');
    expect(relativeTime('2026-01-01T11:59:30Z', now)).toBe('just now');
    expect(relativeTime('2026-01-01T11:00:00Z', now)).toBe('1h ago');
    expect(relativeTime('2025-12-30T12:00:00Z', now)).toBe('2d ago');
  });
});

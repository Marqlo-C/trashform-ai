import { GUIDE, relatedItems, searchGuide } from '../guide';
import { BINS } from '../bins';

describe('item guide', () => {
  it('has unique names and only known bins', () => {
    const names = GUIDE.map((i) => i.name);
    expect(new Set(names).size).toBe(names.length);
    const bins = new Set(BINS.map((b) => b.id));
    GUIDE.forEach((i) => expect(bins.has(i.bin)).toBe(true));
  });

  it('returns everything for an empty query', () => {
    expect(searchGuide('  ')).toHaveLength(GUIDE.length);
  });

  it('matches aliases', () => {
    expect(searchGuide('starbucks').map((i) => i.name)).toContain('Coffee cup');
  });

  it('ranks word-start matches first', () => {
    expect(searchGuide('glass')[0].name).toMatch(/^Glass|glass/i);
  });

  it('tolerates typos', () => {
    expect(searchGuide('pzza').map((i) => i.name)).toContain('Greasy pizza box');
    expect(searchGuide('batery').map((i) => i.name)).toContain('Batteries');
  });

  it('finds nothing for nonsense', () => {
    expect(searchGuide('qqqzzz')).toEqual([]);
  });

  it('suggests related items from the same bin', () => {
    const can = GUIDE.find((i) => i.name === 'Aluminum can')!;
    const related = relatedItems(can);
    expect(related).toHaveLength(3);
    related.forEach((r) => expect(r.bin).toBe('recycle'));
    expect(related.map((r) => r.name)).not.toContain('Aluminum can');
  });
});

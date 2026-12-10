import { api } from '../api';
import * as model from '../model';
import { MATERIALS } from '../materials';

vi.mock('../model', () => ({ classifyPixels: vi.fn() }));

const probs = MATERIALS.map((m) => (m.slug === 'glass' ? 0.95 : m.slug === 'metal' ? 0.03 : 0.02 / 8));

beforeEach(() => {
  localStorage.clear();
  vi.mocked(model.classifyPixels).mockResolvedValue({ probs, detail: 0.3 });
  globalThis.createImageBitmap = vi.fn(async () => ({ width: 400, height: 300, close: vi.fn() })) as never;
});

afterEach(() => vi.restoreAllMocks());

const file = () => new File(['x'], 'jar.jpg', { type: 'image/jpeg' });

it('classifies in the browser and merges in advice from the API', async () => {
  const fetchMock = vi.spyOn(globalThis, 'fetch').mockResolvedValue(new Response(JSON.stringify({
    guidance: { tip: 't', action: 'a', best_practice: 'b', source: 'claude' },
    centers: [{ name: 'Recology' }],
    location: { label: 'Davis, California' },
  })));
  const r = await api.predict(file(), { city: 'Davis' });
  expect(r.material.slug).toBe('glass');
  expect(r.alternatives.map((a) => a.slug)).toEqual(['glass', 'metal', expect.any(String)]);
  expect(r.impact.estimated_size).toBe('medium');
  expect(r.guidance.source).toBe('claude');
  expect(JSON.parse(fetchMock.mock.calls[0][1]!.body as string)).toEqual({ material: 'glass', city: 'Davis' });
  expect((await api.analytics()).summary.total_items).toBe(1);
});

it('falls back to built-in tips when the API is down', async () => {
  vi.spyOn(globalThis, 'fetch').mockRejectedValue(new TypeError('offline'));
  const r = await api.predict(file(), { city: 'Davis', region: 'California' });
  expect(r.guidance.source).toBe('fallback');
  expect(r.location?.label).toBe('Davis, California');
});

it('reports a readable error for files that are not images', async () => {
  globalThis.createImageBitmap = vi.fn(async () => { throw new Error('decode'); }) as never;
  await expect(api.predict(file())).rejects.toThrow(/couldn’t be read/);
});

it('holds back unsure results until the user confirms, then logs the correction', async () => {
  vi.mocked(model.classifyPixels).mockResolvedValue({
    probs: MATERIALS.map((m) => (m.slug === 'cardboard' ? 0.58 : m.slug === 'paper' ? 0.32 : 0.1 / 8)),
    detail: 0.3,
  });
  vi.spyOn(globalThis, 'fetch').mockRejectedValue(new TypeError('offline'));
  const guess = await api.predict(file(), { city: 'Davis' });
  expect(guess.certainty).toBe('unsure');
  expect((await api.analytics()).summary.total_items).toBe(0);

  const fixed = await api.confirm(guess, 'paper');
  expect(fixed.material.slug).toBe('paper');
  expect(fixed.confirmed).toBe(true);
  expect((await api.analytics()).breakdowns.by_material).toEqual({ Paper: 1 });
  expect((await api.feedback()).confusions).toEqual([{ predicted: 'cardboard', actual: 'paper', count: 1 }]);
});

it('treats a nearly blank frame as unknown, however confident the model is', async () => {
  vi.mocked(model.classifyPixels).mockResolvedValue({ probs, detail: 0.01 });
  vi.spyOn(globalThis, 'fetch').mockRejectedValue(new TypeError('offline'));
  const r = await api.predict(file());
  expect(r.confidence).toBeGreaterThan(0.9);
  expect(r.certainty).toBe('unknown');
});

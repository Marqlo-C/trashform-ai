import type { Analytics, Category, FeedbackSummary, Impact, Session } from './types';

/**
 * Per-visitor history kept in localStorage. On a public site each visitor
 * should only see their own stats, and nothing leaves the browser.
 */
const STATS_KEY = 'trashform-stats-v1';
const FEEDBACK_KEY = 'trashform-feedback-v1';
const MAX_SESSIONS = 1000;

interface Stats {
  sessions: Session[];
}
interface FeedbackEntry {
  time: string;
  predicted: string;
  actual: string;
  confidence: number;
}

function read<T>(key: string, empty: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? { ...empty, ...JSON.parse(raw) } : empty;
  } catch {
    return empty;
  }
}

function write(key: string, value: unknown) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* private mode or full storage: stats just won't persist */
  }
}

export function recordItem(material: string, category: Category, impact: Impact, location: string, now = new Date()) {
  const stats = read<Stats>(STATS_KEY, { sessions: [] });
  stats.sessions.push({
    timestamp: now.toISOString(),
    material,
    category,
    estimated_size: impact.estimated_size,
    carbon_saved: impact.co2_saved_kg,
    carbon_avoided: impact.co2_avoided_kg,
    location,
  });
  stats.sessions = stats.sessions.slice(-MAX_SESSIONS);
  write(STATS_KEY, stats);
}

const ACHIEVEMENTS: [string, string, (s: { items: number; co2: number; kinds: number }) => boolean][] = [
  ['First Step', 'Recycled your first item', (s) => s.items >= 1],
  ['Eco Warrior', 'Recycled 10+ items', (s) => s.items >= 10],
  ['Green Champion', 'Recycled 50+ items', (s) => s.items >= 50],
  ['Sustainability Master', 'Recycled 100+ items', (s) => s.items >= 100],
  ['Carbon Saver', 'Saved 10+ kg CO₂', (s) => s.co2 >= 10],
  ['Climate Hero', 'Saved 50+ kg CO₂', (s) => s.co2 >= 50],
  ['Recycling Expert', 'Recycled 5+ kinds of material', (s) => s.kinds >= 5],
];

const sortedCounts = (values: string[]) =>
  Object.fromEntries(
    Object.entries(values.reduce<Record<string, number>>((acc, v) => ({ ...acc, [v]: (acc[v] ?? 0) + 1 }), {}))
      .sort((a, b) => b[1] - a[1]),
  );

const r2 = (n: number) => Math.round(n * 100) / 100;

export function summary(now = new Date()): Analytics {
  const { sessions } = read<Stats>(STATS_KEY, { sessions: [] });
  const saved = sessions.reduce((t, s) => t + s.carbon_saved, 0);
  const avoided = sessions.reduce((t, s) => t + s.carbon_avoided, 0);
  const total = saved + avoided;
  const cutoff = now.getTime() - 30 * 24 * 3600 * 1000;
  const recent = sessions.filter((s) => new Date(s.timestamp).getTime() > cutoff);
  const byMonth = sortedCounts(sessions.map((s) => s.timestamp.slice(0, 7)));
  const lastMonths = Object.keys(byMonth).sort().slice(-3);
  const perMonth = lastMonths.length ? lastMonths.reduce((t, m) => t + byMonth[m], 0) / lastMonths.length : 0;
  const perItem = sessions.length ? total / sessions.length : 0;
  const facts = { items: sessions.length, co2: total, kinds: new Set(sessions.map((s) => s.material)).size };

  return {
    summary: {
      total_items: sessions.length,
      co2_saved_kg: r2(saved),
      co2_avoided_kg: r2(avoided),
      total_impact_kg: r2(total),
      car_miles_equivalent: Math.round((total / 0.404) * 10) / 10,
      trees_equivalent: r2(total / 22),
    },
    recent: { last_30_days: recent.length, sessions: recent.slice(-10).reverse() },
    breakdowns: {
      by_category: sortedCounts(sessions.map((s) => s.category)),
      by_material: sortedCounts(sessions.map((s) => s.material)),
      by_month: Object.fromEntries(Object.entries(byMonth).sort()),
    },
    achievements: ACHIEVEMENTS.map(([name, description, check]) => ({
      name, description, icon: '', unlocked: check(facts),
    })),
    projections: { yearly_items: Math.round(perMonth * 12), yearly_co2_kg: r2(perMonth * 12 * perItem) },
  };
}

export function addFeedback(predicted: string, actual: string, confidence: number, now = new Date()) {
  const { entries } = read<{ entries: FeedbackEntry[] }>(FEEDBACK_KEY, { entries: [] });
  entries.push({ time: now.toISOString(), predicted, actual, confidence });
  write(FEEDBACK_KEY, { entries: entries.slice(-MAX_SESSIONS) });
}

export function feedbackSummary(): FeedbackSummary {
  const { entries } = read<{ entries: FeedbackEntry[] }>(FEEDBACK_KEY, { entries: [] });
  const correct = entries.filter((e) => e.predicted === e.actual).length;
  const confusions = Object.entries(
    entries.filter((e) => e.predicted !== e.actual)
      .reduce<Record<string, number>>((acc, e) => ({ ...acc, [`${e.predicted}>${e.actual}`]: (acc[`${e.predicted}>${e.actual}`] ?? 0) + 1 }), {}),
  )
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5)
    .map(([k, count]) => {
      const [predicted, actual] = k.split('>');
      return { predicted, actual, count };
    });
  return {
    total: entries.length,
    correct,
    accuracy: entries.length ? Math.round((correct / entries.length) * 10000) / 10000 : null,
    confusions,
  };
}

export function resetAll() {
  try {
    localStorage.removeItem(STATS_KEY);
    localStorage.removeItem(FEEDBACK_KEY);
  } catch {
    /* ignore */
  }
}

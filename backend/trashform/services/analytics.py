"""Running totals of everything the user has recycled, stored as JSON."""
from __future__ import annotations

import json
import logging
import os
import tempfile
import threading
from datetime import datetime, timedelta
from pathlib import Path

logger = logging.getLogger(__name__)

MAX_SESSIONS = 1000

ACHIEVEMENTS = [
    # (name, icon, description, predicate)
    ('First Step', '🌱', 'Recycled your first item', lambda d: d['total_items'] >= 1),
    ('Eco Warrior', '♻️', 'Recycled 10+ items', lambda d: d['total_items'] >= 10),
    ('Green Champion', '🏆', 'Recycled 50+ items', lambda d: d['total_items'] >= 50),
    ('Sustainability Master', '🌍', 'Recycled 100+ items', lambda d: d['total_items'] >= 100),
    ('Carbon Saver', '🌬️', 'Saved 10+ kg CO₂', lambda d: _total_impact(d) >= 10),
    ('Climate Hero', '🦸', 'Saved 50+ kg CO₂', lambda d: _total_impact(d) >= 50),
    ('Recycling Expert', '🎯', 'Recycled 5+ kinds of material', lambda d: len(d['items_by_material']) >= 5),
]


def _empty() -> dict:
    return {
        'total_items': 0,
        'total_carbon_saved': 0.0,
        'total_carbon_avoided': 0.0,
        'items_by_category': {},
        'items_by_material': {},
        'items_by_month': {},
        'sessions': [],
    }


def _total_impact(data: dict) -> float:
    return data['total_carbon_saved'] + data['total_carbon_avoided']


class AnalyticsStore:
    def __init__(self, path: Path):
        self.path = Path(path)
        self._lock = threading.Lock()

    def load(self) -> dict:
        try:
            data = json.loads(self.path.read_text())
        except FileNotFoundError:
            return _empty()
        except (OSError, ValueError) as exc:
            logger.warning('Analytics file unreadable, starting fresh: %s', exc)
            return _empty()
        merged = _empty()
        merged.update(data)
        return merged

    def _save(self, data: dict) -> None:
        self.path.parent.mkdir(parents=True, exist_ok=True)
        # Write atomically so a crash never leaves a half-written file.
        fd, tmp = tempfile.mkstemp(dir=self.path.parent, suffix='.tmp')
        with os.fdopen(fd, 'w') as f:
            json.dump(data, f, indent=2)
        os.replace(tmp, self.path)

    def record(self, *, material: str, category: str, impact: dict, location: str,
               now: datetime | None = None) -> None:
        now = now or datetime.now()
        with self._lock:
            data = self.load()
            data['total_items'] += 1
            data['total_carbon_saved'] = round(data['total_carbon_saved'] + impact['co2_saved_kg'], 3)
            data['total_carbon_avoided'] = round(data['total_carbon_avoided'] + impact['co2_avoided_kg'], 3)
            for key, bucket in (('items_by_category', category), ('items_by_material', material),
                                ('items_by_month', now.strftime('%Y-%m'))):
                data[key][bucket] = data[key].get(bucket, 0) + 1
            data['sessions'].append({
                'timestamp': now.isoformat(timespec='seconds'),
                'material': material,
                'category': category,
                'estimated_size': impact['estimated_size'],
                'estimated_weight_kg': impact['estimated_weight_kg'],
                'carbon_saved': impact['co2_saved_kg'],
                'carbon_avoided': impact['co2_avoided_kg'],
                'location': location,
            })
            data['sessions'] = data['sessions'][-MAX_SESSIONS:]
            self._save(data)

    def reset(self) -> None:
        with self._lock:
            self._save(_empty())

    def summary(self, now: datetime | None = None) -> dict:
        now = now or datetime.now()
        data = self.load()
        total = _total_impact(data)
        cutoff = (now - timedelta(days=30)).isoformat()
        recent = [s for s in data['sessions'] if s['timestamp'] > cutoff]

        months = sorted(data['items_by_month'])[-3:]
        if months:
            per_month_items = sum(data['items_by_month'][m] for m in months) / len(months)
            per_item_co2 = total / data['total_items'] if data['total_items'] else 0
            projections = {
                'yearly_items': round(per_month_items * 12),
                'yearly_co2_kg': round(per_month_items * 12 * per_item_co2, 2),
            }
        else:
            projections = {'yearly_items': 0, 'yearly_co2_kg': 0}

        return {
            'summary': {
                'total_items': data['total_items'],
                'co2_saved_kg': round(data['total_carbon_saved'], 2),
                'co2_avoided_kg': round(data['total_carbon_avoided'], 2),
                'total_impact_kg': round(total, 2),
                'car_miles_equivalent': round(total / 0.404, 1),
                'trees_equivalent': round(total / 22, 2),
            },
            'recent': {'last_30_days': len(recent), 'sessions': list(reversed(recent[-10:]))},
            'breakdowns': {
                'by_category': dict(sorted(data['items_by_category'].items(), key=lambda kv: -kv[1])),
                'by_material': dict(sorted(data['items_by_material'].items(), key=lambda kv: -kv[1])),
                'by_month': dict(sorted(data['items_by_month'].items())),
            },
            'achievements': [
                {'name': n, 'icon': i, 'description': d, 'unlocked': bool(check(data))}
                for n, i, d, check in ACHIEVEMENTS
            ],
            'projections': projections,
        }

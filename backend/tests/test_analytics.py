from datetime import datetime, timedelta

from trashform.services.analytics import AnalyticsStore
from trashform.services.impact import calculate_impact


def record(store, cls='glass_training_set', material='Glass', category='recyclable', when=None):
    store.record(material=material, category=category, impact=calculate_impact(cls),
                 location='Davis, California', now=when)


def test_empty_store_summary(tmp_path):
    summary = AnalyticsStore(tmp_path / 'a.json').summary()
    assert summary['summary']['total_items'] == 0
    assert summary['projections'] == {'yearly_items': 0, 'yearly_co2_kg': 0}
    assert not any(a['unlocked'] for a in summary['achievements'])


def test_records_accumulate_and_persist(tmp_path):
    path = tmp_path / 'a.json'
    record(AnalyticsStore(path))
    record(AnalyticsStore(path), 'metal_training_set', 'Metal')
    summary = AnalyticsStore(path).summary()
    assert summary['summary']['total_items'] == 2
    assert summary['breakdowns']['by_material'] == {'Glass': 1, 'Metal': 1}
    assert summary['breakdowns']['by_category'] == {'recyclable': 2}


def test_recent_window_excludes_old_sessions(tmp_path):
    store = AnalyticsStore(tmp_path / 'a.json')
    now = datetime(2026, 6, 1, 12)
    record(store, when=now - timedelta(days=45))
    record(store, when=now - timedelta(days=2))
    summary = store.summary(now=now)
    assert summary['recent']['last_30_days'] == 1


def test_achievements_unlock(tmp_path):
    store = AnalyticsStore(tmp_path / 'a.json')
    for _ in range(10):
        record(store)
    unlocked = {a['name'] for a in store.summary()['achievements'] if a['unlocked']}
    assert {'First Step', 'Eco Warrior'} <= unlocked
    assert 'Green Champion' not in unlocked


def test_corrupt_file_starts_fresh(tmp_path):
    path = tmp_path / 'a.json'
    path.write_text('{not json')
    store = AnalyticsStore(path)
    assert store.summary()['summary']['total_items'] == 0
    record(store)
    assert store.summary()['summary']['total_items'] == 1


def test_legacy_file_without_new_keys_is_upgraded(tmp_path):
    path = tmp_path / 'a.json'
    path.write_text('{"total_items": 3, "total_carbon_saved": 1.0, "total_carbon_avoided": 0.5,'
                    ' "items_by_category": {}, "items_by_month": {}, "sessions": []}')
    store = AnalyticsStore(path)
    record(store)
    assert store.summary()['summary']['total_items'] == 4


def test_reset(tmp_path):
    store = AnalyticsStore(tmp_path / 'a.json')
    record(store)
    store.reset()
    assert store.summary()['summary']['total_items'] == 0

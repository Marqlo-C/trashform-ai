from conftest import GOOD_REPLY, FakeClaude

from trashform.advisor import Advisor, extract_json
from trashform.location import resolve_location

SEATTLE = resolve_location('Seattle')


def test_without_key_uses_offline_guidance():
    result = Advisor(None, 'm').advise('battery', SEATTLE)
    assert result['guidance']['source'] == 'fallback'
    assert result['centers'][0]['address'] == 'Seattle, Washington'


def test_no_location_means_no_centers():
    assert Advisor(None, 'm').advise('glass', None)['centers'] == []


def test_one_call_returns_tips_and_centers():
    fake = FakeClaude([GOOD_REPLY])
    result = Advisor(None, 'test-model', client=fake).advise('glass', SEATTLE)
    assert result['guidance'] == {'tip': 'a fact', 'action': 'rinse it', 'best_practice': 'keep caps on',
                                  'source': 'claude'}
    assert result['centers'][0]['name'] == 'Recology'
    assert result['centers'][0]['source'] == 'claude'
    assert len(fake.calls) == 1
    assert 'Seattle, Washington' in fake.calls[0]['messages'][0]['content']


def test_prompt_skips_centers_without_location():
    fake = FakeClaude(['{"tips": {"tip": "t", "action": "a", "best_practice": "b"}}'])
    result = Advisor(None, 'm', client=fake).advise('paper', None)
    assert '"centers"' not in fake.calls[0]['messages'][0]['content']
    assert result['centers'] == []


def test_api_errors_fall_back():
    fake = FakeClaude([RuntimeError('overloaded')])
    result = Advisor(None, 'm', client=fake).advise('glass', SEATTLE)
    assert result['guidance']['source'] == 'fallback'


def test_malformed_reply_falls_back():
    fake = FakeClaude(['{"tips": {"tip": "only this"}}'])
    assert Advisor(None, 'm', client=fake).advise('glass', SEATTLE)['guidance']['source'] == 'fallback'


def test_centers_are_capped_and_sanitized():
    many = ','.join(f'{{"name": "C{i}", "notes": "{"x" * 500}"}}' for i in range(5))
    reply = f'{{"tips": {{"tip": "t", "action": "a", "best_practice": "b"}}, "centers": [{many}, "junk"]}}'
    centers = Advisor(None, 'm', client=FakeClaude([reply])).advise('glass', SEATTLE)['centers']
    assert len(centers) == 3
    assert all(len(c['notes']) <= 300 for c in centers)


def test_extract_json_ignores_surrounding_prose():
    assert extract_json('Here:\n{"a": 1}\nThanks') == {'a': 1}

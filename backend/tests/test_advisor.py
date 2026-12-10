from conftest import FakeClaude
from trashform.services.advisor import Advisor
from trashform.services.location import KNOWN_CITIES

SEATTLE = KNOWN_CITIES['seattle']


def advisor_with(*replies):
    fake = FakeClaude(replies)
    return Advisor(None, 'test-model', client=fake), fake


def test_disabled_without_key():
    advisor = Advisor(None, 'm')
    assert not advisor.enabled
    assert advisor.tips('battery_training_set')['source'] == 'fallback'
    centers = advisor.recycling_centers('battery_training_set', SEATTLE)
    assert centers[0]['source'] == 'fallback'


def test_parses_centers_wrapped_in_prose():
    reply = 'Here you go:\n[{"name": "Recology", "address": "1 Main St", "hours": "9-5", "materials": ["glass"]}]'
    advisor, fake = advisor_with(reply)
    centers = advisor.recycling_centers('glass_training_set', SEATTLE)
    assert centers == [{
        'name': 'Recology', 'address': '1 Main St', 'phone': None, 'hours': '9-5',
        'materials': ['glass'], 'notes': '', 'source': 'claude',
    }]
    assert fake.calls[0]['model'] == 'test-model'
    assert 'Seattle, Washington' in fake.calls[0]['messages'][0]['content']


def test_caps_centers_at_three():
    reply = '[' + ','.join(f'{{"name": "C{i}"}}' for i in range(5)) + ']'
    advisor, _ = advisor_with(reply)
    assert len(advisor.recycling_centers('glass_training_set', SEATTLE)) == 3


def test_empty_center_list_falls_back():
    advisor, _ = advisor_with('[]')
    assert advisor.recycling_centers('glass_training_set', SEATTLE)[0]['source'] == 'fallback'


def test_api_error_falls_back():
    advisor, _ = advisor_with(RuntimeError('rate limited'), RuntimeError('rate limited'))
    assert advisor.recycling_centers('glass_training_set', SEATTLE)[0]['source'] == 'fallback'
    assert advisor.tips('glass_training_set')['source'] == 'fallback'


def test_parses_tips():
    advisor, _ = advisor_with('{"tip": "a", "action": "b", "best_practice": "c"}')
    assert advisor.tips('paper_training_set') == {
        'tip': 'a', 'action': 'b', 'best_practice': 'c', 'source': 'claude',
    }


def test_malformed_tips_fall_back():
    advisor, _ = advisor_with('{"tip": "missing keys"}')
    assert advisor.tips('plastic_training_set')['source'] == 'fallback'

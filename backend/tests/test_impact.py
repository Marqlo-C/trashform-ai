import pytest
from trashform.materials import CLASS_NAMES
from trashform.services.impact import calculate_impact, estimate_size, format_tree_time


@pytest.mark.parametrize('class_name', CLASS_NAMES)
def test_every_material_has_consistent_impact(class_name):
    impact = calculate_impact(class_name)
    assert impact['total_impact_kg'] == pytest.approx(impact['co2_saved_kg'] + impact['co2_avoided_kg'], abs=2e-3)
    assert impact['estimated_weight_kg'] > 0
    assert impact['car_miles_equivalent'] >= 0


def test_larger_items_have_larger_impact():
    small = calculate_impact('cardboard_training_set', 'small')
    large = calculate_impact('cardboard_training_set', 'large')
    assert large['total_impact_kg'] > small['total_impact_kg']


def test_known_values_for_medium_plastic_bottle():
    impact = calculate_impact('plastic_training_set', 'medium')
    # 30 g bottle: 1.76 kg/kg saved + 3.14 kg/kg avoided
    assert impact['estimated_weight_kg'] == 0.03
    assert impact['co2_saved_kg'] == pytest.approx(0.053, abs=2e-3)
    assert impact['co2_avoided_kg'] == pytest.approx(0.094, abs=2e-3)


@pytest.mark.parametrize('size,expected', [
    ((200, 200), 'small'),
    ((400, 300), 'medium'),
    ((1200, 900), 'large'),
])
def test_estimate_size_default_thresholds(size, expected):
    assert estimate_size(size, 'glass_training_set') == expected


def test_estimate_size_depends_on_material():
    # 220x220 = 48,400 px: small for batteries, small for glass too; 260x260 differs
    assert estimate_size((260, 260), 'battery_training_set') == 'medium'
    assert estimate_size((260, 260), 'cardboard_training_set') == 'small'


@pytest.mark.parametrize('days,text', [
    (3, '3 tree-days'), (1.2, '1 tree-day'), (14, '2.0 tree-weeks'), (60, '2.0 tree-months'), (730, '2.0 tree-years'),
])
def test_format_tree_time(days, text):
    assert format_tree_time(days) == text

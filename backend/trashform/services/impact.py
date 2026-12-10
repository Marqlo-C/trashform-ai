"""Environmental impact estimates for a recycled item."""
from __future__ import annotations

from ..materials import MATERIAL_MAPPING

# Average passenger car: 0.404 kg CO2 per mile (EPA).
CAR_KG_CO2_PER_MILE = 0.404
# A mature tree absorbs roughly 22 kg CO2 per year.
TREE_KG_CO2_PER_YEAR = 22.0
# Average energy to produce 1 kg of material from virgin inputs.
PRODUCTION_KWH_PER_KG = 8.5

# Share of production energy saved by recycling, in percent.
ENERGY_SAVINGS_PCT = {'metal': 74, 'plastic': 88, 'glass': 30, 'paper': 60, 'cardboard': 24}
# Water used to produce 1 kg of virgin material, in liters.
WATER_L_PER_KG = {'metal': 280, 'plastic': 185, 'glass': 120, 'paper': 60, 'cardboard': 50}

_SIZE_THRESHOLDS = {
    # (small below, medium below) in pixels
    'small_items': (50_000, 200_000),
    'variable_items': (80_000, 300_000),
    'default': (100_000, 250_000),
}
_SMALL_ITEMS = {'battery_training_set', 'paper_training_set'}
_VARIABLE_ITEMS = {'cardboard_training_set', 'plastic_training_set'}


def estimate_size(image_size: tuple[int, int], class_name: str) -> str:
    """Rough small/medium/large guess from photo resolution and material type."""
    width, height = image_size
    pixels = width * height
    if class_name in _SMALL_ITEMS:
        small, medium = _SIZE_THRESHOLDS['small_items']
    elif class_name in _VARIABLE_ITEMS:
        small, medium = _SIZE_THRESHOLDS['variable_items']
    else:
        small, medium = _SIZE_THRESHOLDS['default']
    if pixels < small:
        return 'small'
    if pixels < medium:
        return 'medium'
    return 'large'


def format_tree_time(days: float) -> str:
    if days >= 365:
        return f'{days / 365:.1f} tree-years'
    if days >= 30:
        return f'{days / 30:.1f} tree-months'
    if days >= 7:
        return f'{days / 7:.1f} tree-weeks'
    whole = round(days)
    return f'{whole} tree-day' if whole == 1 else f'{whole} tree-days'


def calculate_impact(class_name: str, size: str = 'medium') -> dict:
    material = MATERIAL_MAPPING[class_name]
    factors = material['carbon_per_kg']
    weight = material['typical_weight_kg'] * material['size_multipliers'].get(size, 1.0)

    saved = factors['saved'] * weight
    avoided = factors['landfill'] * weight
    total = saved + avoided

    key = material['display_name'].lower()
    energy_kwh = weight * ENERGY_SAVINGS_PCT.get(key, 40) / 100 * PRODUCTION_KWH_PER_KG
    water_l = weight * WATER_L_PER_KG.get(key, 100)
    tree_days = total / TREE_KG_CO2_PER_YEAR * 365

    return {
        'estimated_size': size,
        'estimated_weight_kg': round(weight, 3),
        'co2_saved_kg': round(saved, 3),
        'co2_avoided_kg': round(avoided, 3),
        'total_impact_kg': round(total, 3),
        'car_miles_equivalent': round(total / CAR_KG_CO2_PER_MILE, 2),
        'tree_absorption_equivalent': format_tree_time(tree_days),
        'energy_saved_kwh': round(energy_kwh, 2),
        'water_saved_liters': round(water_l),
    }

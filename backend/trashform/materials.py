"""Material catalogue: one entry per classifier output class.

Carbon factors come from EPA, Ellen MacArthur Foundation and Carbon Trust
figures, as compiled by the original Trashform team.
"""

MATERIAL_MAPPING = {
    'battery_training_set': {
        'display_name': 'Battery',
        'icon': '🔋',
        'color': '#FF5A5F',
        'category': 'hazardous',
        'refund_potential': 'low',
        'carbon_per_kg': {'saved': 6.2, 'landfill': 18.5},  # Li-ion recycling vs mining
        'typical_weight_kg': 0.05,  # typical AA battery weight
        'size_multipliers': {'small': 0.3, 'medium': 1.0, 'large': 3.0}  # phone vs car battery
    },
    'biological_training_set': {
        'display_name': 'Organic Waste',
        'icon': '🥬',
        'color': '#00A699',
        'category': 'compostable',
        'refund_potential': 'none',
        'carbon_per_kg': {'saved': 0.5, 'landfill': 1.8},  # Composting vs methane emissions
        'typical_weight_kg': 0.2,  # typical food scrap
        'size_multipliers': {'small': 0.5, 'medium': 1.0, 'large': 2.5}
    },
    'cardboard_training_set': {
        'display_name': 'Cardboard',
        'icon': '📦',
        'color': '#FC642D',
        'category': 'recyclable',
        'refund_potential': 'medium',
        'carbon_per_kg': {'saved': 1.1, 'landfill': 0.3},  # Recycled vs virgin paper
        'typical_weight_kg': 0.15,  # typical cardboard box
        'size_multipliers': {'small': 0.3, 'medium': 1.0, 'large': 4.0}
    },
    'clothes_training_set': {
        'display_name': 'Textiles',
        'icon': '👕',
        'color': '#484848',
        'category': 'donation',
        'refund_potential': 'low',
        'carbon_per_kg': {'saved': 3.6, 'landfill': 2.1},  # Reuse vs new textile production
        'typical_weight_kg': 0.4,  # typical t-shirt
        'size_multipliers': {'small': 0.4, 'medium': 1.0, 'large': 2.2}
    },
    'glass_training_set': {
        'display_name': 'Glass',
        'icon': '🍷',
        'color': '#00A699',
        'category': 'recyclable',
        'refund_potential': 'high',
        'carbon_per_kg': {'saved': 0.31, 'landfill': 0.02},  # Glass recycling energy savings
        'typical_weight_kg': 0.35,  # typical glass bottle
        'size_multipliers': {'small': 0.3, 'medium': 1.0, 'large': 2.8}
    },
    'metal_training_set': {
        'display_name': 'Metal',
        'icon': '🥫',
        'color': '#484848',
        'category': 'recyclable',
        'refund_potential': 'high',
        'carbon_per_kg': {'saved': 1.47, 'landfill': 0.12},  # Aluminum: 95% energy savings
        'typical_weight_kg': 0.015,  # typical aluminum can (15g)
        'size_multipliers': {'small': 0.2, 'medium': 1.0, 'large': 5.0}
    },
    'paper_training_set': {
        'display_name': 'Paper',
        'icon': '📄',
        'color': '#FC642D',
        'category': 'recyclable',
        'refund_potential': 'low',
        'carbon_per_kg': {'saved': 1.38, 'landfill': 0.98},  # Paper recycling vs virgin pulp
        'typical_weight_kg': 0.08,  # typical stack of papers
        'size_multipliers': {'small': 0.3, 'medium': 1.0, 'large': 3.0}
    },
    'plastic_training_set': {
        'display_name': 'Plastic',
        'icon': '🥤',
        'color': '#FF5A5F',
        'category': 'recyclable',
        'refund_potential': 'medium',
        'carbon_per_kg': {'saved': 1.76, 'landfill': 3.14},  # PET recycling vs new production
        'typical_weight_kg': 0.03,  # typical plastic bottle (30g)
        'size_multipliers': {'small': 0.2, 'medium': 1.0, 'large': 4.0}
    },
    'shoes_training_set': {
        'display_name': 'Footwear',
        'icon': '👟',
        'color': '#484848',
        'category': 'donation',
        'refund_potential': 'none',
        'carbon_per_kg': {'saved': 2.8, 'landfill': 1.2},  # Shoe reuse vs new production
        'typical_weight_kg': 0.6,  # typical pair of shoes
        'size_multipliers': {'small': 0.6, 'medium': 1.0, 'large': 1.8}
    },
    'trash_training_set': {
        'display_name': 'General Waste',
        'icon': '🗑️',
        'color': '#767676',
        'category': 'landfill',
        'refund_potential': 'none',
        'carbon_per_kg': {'saved': 0.0, 'landfill': 0.67},  # Landfill methane emissions
        'typical_weight_kg': 0.1,  # various small items
        'size_multipliers': {'small': 0.3, 'medium': 1.0, 'large': 3.0}
    }
}


# Order matters: it must match the model's output layer (alphabetical class folders).
CLASS_NAMES = list(MATERIAL_MAPPING.keys())


def material_slug(class_name: str) -> str:
    """'plastic_training_set' -> 'plastic'."""
    return class_name.removesuffix('_training_set')


SLUG_TO_CLASS = {material_slug(name): name for name in CLASS_NAMES}

from trashform.catalog import materials, offline_tips


def test_ten_materials_in_model_output_order():
    entries = list(materials().values())
    assert len(entries) == 10
    # Keras orders classes alphabetically by training folder name; so must we.
    model_classes = [m['modelClass'] for m in entries]
    assert model_classes == sorted(model_classes)


def test_every_material_has_impact_factors():
    for m in materials().values():
        assert m['typicalWeightKg'] > 0
        assert set(m['sizeMultipliers']) == {'small', 'medium', 'large'}
        assert set(m['carbonPerKg']) == {'saved', 'landfill'}


def test_offline_tips_fall_back_to_generic():
    assert offline_tips('battery')['tip'] != offline_tips('shoes')['tip']
    assert set(offline_tips('shoes')) == {'tip', 'action', 'best_practice'}

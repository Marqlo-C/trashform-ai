import pytest

from trashform.location import parse_coords, resolve_location


def test_nothing_shared_means_no_location():
    assert resolve_location() is None
    assert resolve_location('  ', None) is None


def test_city_and_region_from_browser():
    loc = resolve_location('Fresno', 'California', '36.74', '-119.79')
    assert loc.label == 'Fresno, California'
    assert (loc.lat, loc.lng) == (36.74, -119.79)


def test_known_city_fills_region_and_title_cases():
    assert resolve_location('seattle').label == 'Seattle, Washington'


def test_coordinates_without_a_name():
    loc = resolve_location(None, None, 47.6, -122.3)
    assert loc.label == 'your area'


@pytest.mark.parametrize('lat,lng', [('abc', '1'), ('95', '0'), ('0', '-200'), (None, '5')])
def test_bad_coordinates_are_ignored(lat, lng):
    assert parse_coords(lat, lng) is None
    assert resolve_location('Austin', lat=lat, lng=lng).lat is None


def test_long_city_names_are_truncated_before_reaching_a_prompt():
    assert len(resolve_location('x' * 500).city) == 80

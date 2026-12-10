import numpy as np
import pytest
import requests
from conftest import make_image
from trashform.services import location as loc
from trashform.services.classifier import InvalidImageError, load_image, preprocess


def test_known_city_is_case_insensitive():
    assert loc.location_for_city('  SEATTLE ').region == 'Washington'


def test_unknown_city_keeps_name():
    place = loc.location_for_city('fresno')
    assert place.city == 'Fresno'
    assert place.label == 'Fresno'


def test_ip_lookup_failure_uses_default(monkeypatch):
    def boom(*_, **__):
        raise requests.ConnectionError('offline')

    monkeypatch.setattr(loc.requests, 'get', boom)
    assert loc.location_from_ip() == loc.DEFAULT_LOCATION


def test_resolve_prefers_city_over_ip(monkeypatch):
    monkeypatch.setattr(loc, 'location_from_ip', lambda: pytest.fail('should not call IP lookup'))
    assert loc.resolve_location('Austin').city == 'Austin'


def test_preprocess_matches_mobilenet_range():
    arr = preprocess(load_image(make_image((640, 480)).read()))
    assert arr.shape == (1, 224, 224, 3)
    assert arr.dtype == np.float32
    assert -1.0 <= arr.min() and arr.max() <= 1.0


def test_load_image_rejects_garbage():
    with pytest.raises(InvalidImageError):
        load_image(b'definitely not an image')


def test_load_image_converts_to_rgb():
    img = load_image(make_image(fmt='PNG').read())
    assert img.mode == 'RGB'


def test_coordinates_win_over_everything(monkeypatch):
    monkeypatch.setattr(loc, 'location_from_ip', lambda: pytest.fail('should not call IP lookup'))
    place = loc.resolve_location('Fresno', use_ip=True, region='California', lat='36.74', lng='-119.79')
    assert (place.city, place.region, place.lat, place.lng) == ('Fresno', 'California', 36.74, -119.79)
    assert place.label == 'Fresno, California'


def test_coordinates_without_city_name():
    place = loc.resolve_location(None, lat='47.6', lng='-122.3')
    assert place.label == 'your area'
    assert place.lat == 47.6


@pytest.mark.parametrize('lat,lng', [('abc', '1'), ('95', '0'), ('0', '-200'), (None, '5')])
def test_bad_coordinates_are_ignored(lat, lng):
    assert loc.resolve_location('Austin', lat=lat, lng=lng).city == 'Austin'


def test_typed_city_gets_region_from_browser():
    assert loc.resolve_location('Fresno', region='California').label == 'Fresno, California'


def test_no_location_and_ip_off_uses_default(monkeypatch):
    monkeypatch.setattr(loc, 'location_from_ip', lambda: pytest.fail('IP lookup is off'))
    assert loc.resolve_location(None) == loc.DEFAULT_LOCATION

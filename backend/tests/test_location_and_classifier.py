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

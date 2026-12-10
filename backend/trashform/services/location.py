"""Resolve the user's location from a city name or their IP address."""
from __future__ import annotations

import logging
from dataclasses import asdict, dataclass

import requests

logger = logging.getLogger(__name__)


@dataclass(frozen=True)
class Location:
    city: str
    region: str
    country: str
    lat: float
    lng: float

    @property
    def label(self) -> str:
        return ', '.join(part for part in (self.city, self.region) if part)

    def to_dict(self) -> dict:
        return {**asdict(self), 'label': self.label}


DEFAULT_LOCATION = Location('Davis', 'California', 'United States', 38.5449, -121.7405)

KNOWN_CITIES = {
    'davis': DEFAULT_LOCATION,
    'san francisco': Location('San Francisco', 'California', 'United States', 37.7749, -122.4194),
    'los angeles': Location('Los Angeles', 'California', 'United States', 34.0522, -118.2437),
    'new york': Location('New York', 'New York', 'United States', 40.7128, -74.0060),
    'seattle': Location('Seattle', 'Washington', 'United States', 47.6062, -122.3321),
    'portland': Location('Portland', 'Oregon', 'United States', 45.5152, -122.6784),
    'austin': Location('Austin', 'Texas', 'United States', 30.2672, -97.7431),
    'denver': Location('Denver', 'Colorado', 'United States', 39.7392, -104.9903),
}


def location_for_city(name: str) -> Location:
    key = name.strip().lower()
    if key in KNOWN_CITIES:
        return KNOWN_CITIES[key]
    # Unknown city: keep the name so Claude can still search it; no coordinates.
    return Location(name.strip().title(), '', '', DEFAULT_LOCATION.lat, DEFAULT_LOCATION.lng)


def location_from_ip(timeout: float = 4.0) -> Location:
    try:
        resp = requests.get('https://ipapi.co/json/', timeout=timeout)
        resp.raise_for_status()
        data = resp.json()
        if data.get('city'):
            return Location(
                data['city'],
                data.get('region', ''),
                data.get('country_name', ''),
                float(data.get('latitude') or 0),
                float(data.get('longitude') or 0),
            )
    except (requests.RequestException, ValueError) as exc:
        logger.warning('IP geolocation failed: %s', exc)
    return DEFAULT_LOCATION


def parse_coords(lat: str | None, lng: str | None) -> tuple[float, float] | None:
    """Validate browser-supplied coordinates; anything malformed is ignored."""
    try:
        la, ln = float(lat), float(lng)  # type: ignore[arg-type]
    except (TypeError, ValueError):
        return None
    if -90 <= la <= 90 and -180 <= ln <= 180:
        return la, ln
    return None


def resolve_location(city: str | None, use_ip: bool = False, *, region: str | None = None,
                     lat: str | None = None, lng: str | None = None) -> Location:
    """Best available location, in order: browser coordinates, typed city, IP lookup, default.

    Browser geolocation is the accurate path: the frontend asks the user's
    permission, then sends coordinates plus a reverse-geocoded city name.
    """
    coords = parse_coords(lat, lng)
    name = (city or '').strip()
    if coords:
        known = KNOWN_CITIES.get(name.lower())
        return Location(
            city=name or 'your area',
            region=(region or '').strip() or (known.region if known else ''),
            country=known.country if known else '',
            lat=coords[0],
            lng=coords[1],
        )
    if name:
        place = location_for_city(name)
        if region and region.strip() and not place.region:
            return Location(place.city, region.strip(), place.country, place.lat, place.lng)
        return place
    return location_from_ip() if use_ip else DEFAULT_LOCATION

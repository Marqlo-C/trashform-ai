"""Turn what the browser sends (a city name and/or coordinates) into a Location."""
from __future__ import annotations

from dataclasses import asdict, dataclass


@dataclass(frozen=True)
class Location:
    city: str
    region: str
    lat: float | None = None
    lng: float | None = None

    @property
    def label(self) -> str:
        return ', '.join(part for part in (self.city, self.region) if part)

    def to_dict(self) -> dict:
        return {**asdict(self), 'label': self.label}


KNOWN_REGIONS = {
    'davis': 'California',
    'san francisco': 'California',
    'los angeles': 'California',
    'new york': 'New York',
    'seattle': 'Washington',
    'portland': 'Oregon',
    'austin': 'Texas',
    'denver': 'Colorado',
}


def parse_coords(lat, lng) -> tuple[float, float] | None:
    """Validate client-supplied coordinates; anything malformed is ignored."""
    try:
        la, ln = float(lat), float(lng)
    except (TypeError, ValueError):
        return None
    if -90 <= la <= 90 and -180 <= ln <= 180:
        return la, ln
    return None


def resolve_location(city: str | None = None, region: str | None = None,
                     lat=None, lng=None) -> Location | None:
    """Best available location, or None when the user shared nothing.

    The browser asks for permission, then sends coordinates plus a
    reverse-geocoded city name; a typed city works too. A city name is
    capped in length since it ends up in a prompt.
    """
    name = (city or '').strip()[:80]
    region = (region or '').strip()[:80] or KNOWN_REGIONS.get(name.lower(), '')
    coords = parse_coords(lat, lng)
    if not name and not coords:
        return None
    if name:
        name = name if any(c.isupper() for c in name) else name.title()
    return Location(
        city=name or 'your area',
        region=region,
        lat=coords[0] if coords else None,
        lng=coords[1] if coords else None,
    )

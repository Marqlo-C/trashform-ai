"""Framework-free request logic shared by the Vercel functions and the local dev server.

Each handler takes plain Python values and returns (status, body) so it can be
tested without HTTP.
"""
from __future__ import annotations

import os
from dataclasses import dataclass, field

from .advisor import Advisor
from .catalog import materials
from .location import resolve_location
from .ratelimit import RateLimiter, TTLCache


@dataclass
class Services:
    advisor: Advisor
    limiter: RateLimiter = field(default_factory=lambda: RateLimiter(
        limit=int(os.getenv('RATE_LIMIT_PER_10_MIN', '20')), window=600))
    cache: TTLCache = field(default_factory=TTLCache)


def from_env() -> Services:
    return Services(Advisor(os.getenv('CLAUDE_API_KEY') or os.getenv('ANTHROPIC_API_KEY'),
                            os.getenv('CLAUDE_MODEL', 'claude-sonnet-5-5')))


def health(svc: Services) -> tuple[int, dict]:
    return 200, {'status': 'ok', 'claude_enabled': svc.advisor.enabled}


def advise(svc: Services, body: dict | None, client_ip: str) -> tuple[int, dict]:
    """POST /api/advise {material, city?, region?, lat?, lng?} -> guidance + drop-offs."""
    if not isinstance(body, dict):
        return 400, {'error': 'Send a JSON object.', 'status': 400}
    slug = body.get('material')
    if slug not in materials():
        return 400, {'error': f'"material" must be one of: {", ".join(materials())}.', 'status': 400}

    location = resolve_location(body.get('city'), body.get('region'), body.get('lat'), body.get('lng'))
    payload = {'location': location.to_dict() if location else None}

    key = (slug, location.label.lower() if location else '')
    cached = svc.cache.get(key)
    if cached:
        return 200, {**cached, **payload, 'cached': True}

    if svc.advisor.enabled and not svc.limiter.allow(client_ip or 'unknown'):
        # Over the limit: still answer, just without spending a Claude call.
        return 200, {**svc.advisor.offline(slug, location), **payload, 'limited': True}

    result = svc.advisor.advise(slug, location)
    if result['guidance']['source'] == 'claude':
        svc.cache.set(key, result)
    return 200, {**result, **payload}

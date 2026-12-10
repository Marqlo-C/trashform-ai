"""Recycling guidance and nearby drop-offs from Claude, with offline fallbacks.

One Claude call returns both the tips and the drop-off list. Every failure
path (no key, network error, bad JSON) degrades to built-in guidance rather
than raising, so the app never breaks because of the LLM.
"""
from __future__ import annotations

import json
import logging
import random
import re
from typing import Any

from .catalog import materials, offline_tips
from .location import Location

logger = logging.getLogger(__name__)

TIP_ANGLES = (
    'environmental impact', 'economic benefits', 'surprising facts',
    'global statistics', 'local impact', 'innovation and technology',
)


def extract_json(text: str) -> Any:
    """Pull the first JSON object out of a model reply, tolerating prose around it."""
    match = re.search(r'\{.*\}', text, re.DOTALL)
    if not match:
        raise ValueError('No JSON object in reply')
    return json.loads(match.group())


def fallback_centers(material_name: str, location: Location | None) -> list[dict]:
    if location is None:
        return []
    return [{
        'name': 'Local recycling center',
        'address': location.label,
        'phone': None,
        'hours': 'Check locally',
        'materials': [material_name.lower()],
        'notes': 'Search your city or county waste-management site for the nearest drop-off.',
        'source': 'fallback',
    }]


def clean_centers(raw: Any, material_name: str, location: Location) -> list[dict]:
    if not isinstance(raw, list):
        return []
    return [
        {
            'name': str(c.get('name') or 'Recycling center')[:120],
            'address': str(c.get('address') or location.label)[:200],
            'phone': (str(c['phone'])[:40] if c.get('phone') else None),
            'hours': str(c.get('hours') or 'Call ahead for hours')[:120],
            'materials': [str(m)[:40] for m in (c.get('materials') or [material_name.lower()])][:8],
            'notes': str(c.get('notes') or '')[:300],
            'source': 'claude',
        }
        for c in raw[:3]
        if isinstance(c, dict)
    ]


class Advisor:
    def __init__(self, api_key: str | None, model: str, client: Any = None):
        self.model = model
        self._client = client
        if self._client is None and api_key:
            import anthropic

            self._client = anthropic.Anthropic(api_key=api_key, timeout=20.0, max_retries=1)

    @property
    def enabled(self) -> bool:
        return self._client is not None

    def offline(self, slug: str, location: Location | None) -> dict:
        name = materials()[slug]['name']
        return {
            'guidance': {**offline_tips(slug), 'source': 'fallback'},
            'centers': fallback_centers(name, location),
        }

    def _prompt(self, name: str, location: Location | None) -> str:
        parts = [
            f'Someone is about to throw away an item made of {name.lower()}.',
            'Reply with only a JSON object with these keys:',
            f'"tips": an object with "tip" (a specific, surprising fact about {name.lower()}, focused on '
            f'{random.choice(TIP_ANGLES)}), "action" (one concrete step before disposing of it) and '
            '"best_practice" (an expert tip). One or two sentences each, with real numbers where possible.',
        ]
        if location:
            parts.append(
                f'"centers": up to 3 real recycling or drop-off facilities in {location.label} that accept '
                f'{name.lower()}, each with "name", "address", "phone", "hours", "materials" (array) and "notes". '
                'Only include facilities you are confident exist; use [] if unsure.'
            )
        return '\n'.join(parts)

    def advise(self, slug: str, location: Location | None) -> dict:
        name = materials()[slug]['name']
        if not self.enabled:
            return self.offline(slug, location)
        try:
            message = self._client.messages.create(
                model=self.model,
                max_tokens=900,
                messages=[{'role': 'user', 'content': self._prompt(name, location)}],
            )
            text = ''.join(b.text for b in message.content if getattr(b, 'type', 'text') == 'text')
            data = extract_json(text)
            tips = data.get('tips') or {}
            guidance = {
                'tip': str(tips['tip']),
                'action': str(tips['action']),
                'best_practice': str(tips['best_practice']),
                'source': 'claude',
            }
        except Exception as exc:  # network, auth, rate limits, parsing: never break a result
            logger.warning('Claude advice failed: %s', exc)
            return self.offline(slug, location)

        centers = clean_centers(data.get('centers'), name, location) if location else []
        return {'guidance': guidance, 'centers': centers or fallback_centers(name, location)}

"""Recycling-center lookups and sustainability tips, powered by Claude.

Every method degrades gracefully: with no API key, or if a call fails,
it returns sensible offline guidance instead of raising.
"""
from __future__ import annotations

import json
import logging
import random
import re
from typing import Any

from ..materials import MATERIAL_MAPPING
from .location import Location

logger = logging.getLogger(__name__)

FALLBACK_TIPS = {
    'battery_training_set': {
        'tip': 'Batteries contain toxic metals that can leach into groundwater from landfills.',
        'action': 'Never put batteries in household trash; take them to a battery drop-off point.',
        'best_practice': 'Tape the terminals of lithium batteries before drop-off to prevent fires.',
    },
    'plastic_training_set': {
        'tip': 'Most plastic items can be recycled, but food residue can spoil a whole batch.',
        'action': 'Rinse containers and check the resin number before recycling.',
        'best_practice': 'Numbers 1 (PET) and 2 (HDPE) are the most widely accepted.',
    },
    'cardboard_training_set': {
        'tip': 'Cardboard fibers can be recycled five to seven times before they get too short to use.',
        'action': 'Flatten boxes and remove plastic tape and packing material.',
        'best_practice': 'Keep it dry: wet or greasy cardboard (like pizza boxes) belongs in compost.',
    },
    'paper_training_set': {
        'tip': 'Recycling a ton of paper saves roughly 17 trees and 26,000 liters of water.',
        'action': 'Remove plastic windows, spiral bindings and food-stained sheets.',
        'best_practice': 'Shredded paper often jams sorting machines; bag it or compost it.',
    },
    'metal_training_set': {
        'tip': 'Recycled aluminum uses about 95% less energy than making it from ore.',
        'action': 'Rinse cans; there is no need to crush them, sorting machines prefer them whole.',
        'best_practice': 'Aluminum foil and trays are recyclable too if clean and balled up.',
    },
    'clothes_training_set': {
        'tip': 'Most discarded textiles could be reused or recycled, but end up in landfill.',
        'action': 'Wash items and donate anything still wearable.',
        'best_practice': 'Worn-out fabric can go to textile recycling bins, even with holes.',
    },
    'glass_training_set': {
        'tip': 'Glass can be recycled endlessly without losing quality.',
        'action': 'Remove lids and rinse containers before recycling.',
        'best_practice': 'Separate by color where your program asks for it.',
    },
}
GENERIC_TIP = {
    'tip': 'Every correctly sorted item keeps recycling streams clean and valuable.',
    'action': 'Check your local rules for how to dispose of this item.',
    'best_practice': 'When in doubt, ask your local waste management facility.',
}
TIP_ANGLES = (
    'environmental impact', 'economic benefits', 'surprising facts',
    'global statistics', 'local impact', 'innovation and technology',
)


def _extract_json(text: str, opener: str, closer: str) -> Any:
    match = re.search(re.escape(opener) + r'.*' + re.escape(closer), text, re.DOTALL)
    if not match:
        raise ValueError('No JSON found in response')
    return json.loads(match.group())


class Advisor:
    def __init__(self, api_key: str | None, model: str, client: Any = None):
        self.model = model
        self._client = client
        if self._client is None and api_key:
            import anthropic

            self._client = anthropic.Anthropic(api_key=api_key)

    @property
    def enabled(self) -> bool:
        return self._client is not None

    def _ask(self, prompt: str, max_tokens: int) -> str:
        message = self._client.messages.create(
            model=self.model,
            max_tokens=max_tokens,
            messages=[{'role': 'user', 'content': prompt}],
        )
        return ''.join(block.text for block in message.content if getattr(block, 'type', 'text') == 'text')

    def _fallback_center(self, material_name: str, location: Location) -> list[dict]:
        return [{
            'name': 'Local recycling center',
            'address': location.label,
            'phone': None,
            'hours': 'Check locally',
            'materials': [material_name.lower()],
            'notes': 'Search your city or county waste-management site for the nearest drop-off.',
            'source': 'fallback',
        }]

    def recycling_centers(self, class_name: str, location: Location) -> list[dict]:
        material_name = MATERIAL_MAPPING[class_name]['display_name']
        if not self.enabled:
            return self._fallback_center(material_name, location)

        prompt = (
            f'List up to 3 real recycling or drop-off facilities in {location.label} '
            f'that accept {material_name.lower()}. Reply with only a JSON array of objects with keys '
            '"name", "address", "phone", "hours", "materials" (array of strings), "notes". '
            'Only include facilities you are confident exist; return [] if unsure.'
        )
        try:
            centers = _extract_json(self._ask(prompt, 1000), '[', ']')
            cleaned = [
                {
                    'name': str(c.get('name', 'Recycling center')),
                    'address': str(c.get('address', location.label)),
                    'phone': c.get('phone') or None,
                    'hours': c.get('hours') or 'Call ahead for hours',
                    'materials': list(c.get('materials') or [material_name.lower()]),
                    'notes': c.get('notes') or '',
                    'source': 'claude',
                }
                for c in centers[:3]
                if isinstance(c, dict)
            ]
            return cleaned or self._fallback_center(material_name, location)
        except Exception as exc:  # network, auth, parsing: never break a prediction
            logger.warning('Center lookup failed: %s', exc)
            return self._fallback_center(material_name, location)

    def tips(self, class_name: str) -> dict:
        fallback = FALLBACK_TIPS.get(class_name, GENERIC_TIP)
        if not self.enabled:
            return {**fallback, 'source': 'fallback'}

        material_name = MATERIAL_MAPPING[class_name]['display_name']
        prompt = (
            f'Give recycling guidance for {material_name}, focused on {random.choice(TIP_ANGLES)}. '
            'Reply with only a JSON object with keys "tip" (a specific, surprising fact), '
            '"action" (one concrete step before disposing of it), and "best_practice" '
            '(an expert tip). One or two sentences each, with real numbers where possible.'
        )
        try:
            data = _extract_json(self._ask(prompt, 500), '{', '}')
            return {
                'tip': str(data['tip']),
                'action': str(data['action']),
                'best_practice': str(data['best_practice']),
                'source': 'claude',
            }
        except Exception as exc:
            logger.warning('Tip generation failed: %s', exc)
            return {**fallback, 'source': 'fallback'}

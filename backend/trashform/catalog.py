"""Materials and offline tips, read from the JSON files shared with the frontend."""
from __future__ import annotations

import json
from functools import cache
from pathlib import Path

SHARED = Path(__file__).resolve().parents[2] / 'shared'


@cache
def _load(name: str) -> dict:
    return json.loads((SHARED / name).read_text())


def materials() -> dict[str, dict]:
    """Material slug -> catalogue entry, in model output order."""
    return {m['slug']: m for m in _load('materials.json')['materials']}


def offline_tips(slug: str) -> dict:
    tips = _load('tips.json')
    return dict(tips['byMaterial'].get(slug, tips['generic']))

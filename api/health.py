"""Vercel function: GET /api/health -> whether Claude is configured."""
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent / 'backend'))

from trashform.http import HealthHandler as handler  # noqa: E402,F401

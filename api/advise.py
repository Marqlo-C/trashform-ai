"""Vercel function: POST /api/advise -> Claude recycling guidance and nearby drop-offs."""
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent / 'backend'))

from trashform.http import AdviseHandler as handler  # noqa: E402,F401

import sys
from pathlib import Path
from types import SimpleNamespace

import pytest

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))

from trashform.advisor import Advisor  # noqa: E402
from trashform.handlers import Services  # noqa: E402
from trashform.ratelimit import RateLimiter, TTLCache  # noqa: E402


class FakeClaude:
    """Mimics anthropic.Anthropic().messages.create with canned replies."""

    def __init__(self, replies):
        self.replies = list(replies)
        self.calls = []
        self.messages = self

    def create(self, **kwargs):
        self.calls.append(kwargs)
        reply = self.replies.pop(0)
        if isinstance(reply, Exception):
            raise reply
        return SimpleNamespace(content=[SimpleNamespace(type='text', text=reply)])


GOOD_REPLY = (
    'Sure! {"tips": {"tip": "a fact", "action": "rinse it", "best_practice": "keep caps on"}, '
    '"centers": [{"name": "Recology", "address": "1 Main St", "hours": "9-5", "materials": ["glass"]}]}'
)


@pytest.fixture
def make_services():
    def make(*replies, limit=20):
        fake = FakeClaude(replies) if replies else None
        advisor = Advisor(None, 'test-model', client=fake)
        return Services(advisor=advisor, limiter=RateLimiter(limit, 600), cache=TTLCache()), fake
    return make

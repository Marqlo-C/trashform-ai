"""User corrections to predictions, kept as JSON lines.

Only labels are stored (never the photo), which is enough to measure
real-world accuracy and see which materials the model confuses.
"""
from __future__ import annotations

import json
import threading
from collections import Counter
from datetime import datetime
from pathlib import Path


class FeedbackStore:
    def __init__(self, path: Path):
        self.path = Path(path)
        self._lock = threading.Lock()

    def add(self, *, predicted: str, actual: str, confidence: float | None = None,
            now: datetime | None = None) -> None:
        entry = {
            'time': (now or datetime.now()).isoformat(timespec='seconds'),
            'predicted': predicted,
            'actual': actual,
            'correct': predicted == actual,
            'confidence': confidence,
        }
        with self._lock:
            self.path.parent.mkdir(parents=True, exist_ok=True)
            with self.path.open('a') as f:
                f.write(json.dumps(entry) + '\n')

    def entries(self) -> list[dict]:
        try:
            lines = self.path.read_text().splitlines()
        except FileNotFoundError:
            return []
        out = []
        for line in lines:
            try:
                out.append(json.loads(line))
            except ValueError:
                continue  # skip a corrupt line rather than failing
        return out

    def summary(self) -> dict:
        entries = self.entries()
        correct = sum(1 for e in entries if e.get('correct'))
        confusions = Counter((e['predicted'], e['actual']) for e in entries if not e.get('correct'))
        return {
            'total': len(entries),
            'correct': correct,
            'accuracy': round(correct / len(entries), 4) if entries else None,
            'confusions': [
                {'predicted': p, 'actual': a, 'count': n} for (p, a), n in confusions.most_common(5)
            ],
        }

    def reset(self) -> None:
        with self._lock:
            self.path.unlink(missing_ok=True)

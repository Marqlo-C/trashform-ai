"""Application settings, read from the environment (and an optional .env file)."""
from __future__ import annotations

import os
from dataclasses import dataclass, field
from pathlib import Path

PROJECT_ROOT = Path(__file__).resolve().parents[2]


def load_dotenv(path: Path) -> None:
    """Minimal .env loader: KEY=VALUE lines, existing variables win."""
    if not path.is_file():
        return
    for raw in path.read_text().splitlines():
        line = raw.strip()
        if not line or line.startswith('#') or '=' not in line:
            continue
        key, value = line.split('=', 1)
        os.environ.setdefault(key.strip(), value.strip().strip('"').strip("'"))


@dataclass
class Config:
    model_path: Path = field(
        default_factory=lambda: Path(os.getenv('MODEL_PATH', PROJECT_ROOT / 'models' / 'best_garbage_model.h5'))
    )
    data_dir: Path = field(default_factory=lambda: Path(os.getenv('DATA_DIR', PROJECT_ROOT / 'data')))
    frontend_dist: Path = field(default_factory=lambda: PROJECT_ROOT / 'frontend' / 'dist')
    claude_api_key: str | None = field(default_factory=lambda: os.getenv('CLAUDE_API_KEY') or None)
    claude_model: str = field(default_factory=lambda: os.getenv('CLAUDE_MODEL', 'claude-sonnet-5-5'))
    max_upload_mb: int = field(default_factory=lambda: int(os.getenv('MAX_UPLOAD_MB', '10')))
    use_ip_geolocation: bool = field(default_factory=lambda: os.getenv('IP_GEOLOCATION', '1') == '1')

    @property
    def analytics_file(self) -> Path:
        return self.data_dir / 'recycling_analytics.json'

    @property
    def feedback_file(self) -> Path:
        return self.data_dir / 'feedback.jsonl'

    @classmethod
    def from_env(cls) -> Config:
        load_dotenv(PROJECT_ROOT / '.env')
        return cls()

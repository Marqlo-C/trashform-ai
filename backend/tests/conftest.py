import io
from types import SimpleNamespace

import pytest
from PIL import Image
from trashform import create_app
from trashform.config import Config
from trashform.services.advisor import Advisor
from trashform.services.classifier import Prediction, load_image


class FakeClassifier:
    """Stands in for the TensorFlow model: always predicts `class_name`."""

    ready = True

    def __init__(self, class_name='plastic_training_set', confidence=0.9):
        self.class_name = class_name
        self.confidence = confidence

    def predict(self, image_bytes):
        img = load_image(image_bytes)
        rest = (1 - self.confidence) / 2
        return Prediction(
            class_name=self.class_name,
            confidence=self.confidence,
            image_size=img.size,
            probabilities={self.class_name: self.confidence, 'glass_training_set': rest,
                           'metal_training_set': rest},
        )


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


@pytest.fixture
def config(tmp_path):
    return Config(
        model_path=tmp_path / 'missing.h5',
        data_dir=tmp_path / 'data',
        frontend_dist=tmp_path / 'dist',
        claude_api_key=None,
        use_ip_geolocation=False,
    )


@pytest.fixture
def classifier():
    return FakeClassifier()


@pytest.fixture
def app(config, classifier):
    app = create_app(config, classifier=classifier, advisor=Advisor(None, 'test-model'))
    app.testing = True
    return app


@pytest.fixture
def client(app):
    return app.test_client()


def make_image(size=(400, 300), fmt='PNG'):
    buf = io.BytesIO()
    Image.new('RGB', size, 'steelblue').save(buf, fmt)
    buf.seek(0)
    return buf

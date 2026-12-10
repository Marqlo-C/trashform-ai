"""Image classification with the fine-tuned MobileNetV2 model."""
from __future__ import annotations

import io
import logging
import threading
from dataclasses import dataclass
from pathlib import Path
from typing import Protocol

import numpy as np
from PIL import Image, UnidentifiedImageError

from ..materials import CLASS_NAMES

logger = logging.getLogger(__name__)

INPUT_SIZE = (224, 224)


class InvalidImageError(ValueError):
    """The upload is not an image Pillow can decode."""


@dataclass(frozen=True)
class Prediction:
    class_name: str
    confidence: float
    image_size: tuple[int, int]  # original (width, height)
    probabilities: dict[str, float]


class Classifier(Protocol):
    def predict(self, image_bytes: bytes) -> Prediction: ...

    @property
    def ready(self) -> bool: ...


def load_image(image_bytes: bytes) -> Image.Image:
    try:
        img = Image.open(io.BytesIO(image_bytes))
        img.load()
    except (UnidentifiedImageError, OSError) as exc:
        raise InvalidImageError('File is not a readable image') from exc
    return img.convert('RGB')


def preprocess(img: Image.Image) -> np.ndarray:
    """Match training: MobileNetV2 preprocess_input scales pixels to [-1, 1]."""
    arr = np.asarray(img.resize(INPUT_SIZE), dtype=np.float32)
    arr = arr / 127.5 - 1.0
    return np.expand_dims(arr, axis=0)


class KerasClassifier:
    """Loads the Keras model lazily so the server starts instantly."""

    def __init__(self, model_path: Path):
        self.model_path = Path(model_path)
        self._model = None
        self._lock = threading.Lock()
        self._infer_lock = threading.Lock()

    @property
    def ready(self) -> bool:
        return self._model is not None

    def _get_model(self):
        if self._model is None:
            with self._lock:
                if self._model is None:
                    import tensorflow as tf  # heavy import, deferred on purpose

                    logger.info('Loading model from %s', self.model_path)
                    self._model = tf.keras.models.load_model(self.model_path)
        return self._model

    def warm_up(self) -> None:
        self._get_model()

    def predict(self, image_bytes: bytes) -> Prediction:
        img = load_image(image_bytes)
        batch = preprocess(img)
        model = self._get_model()
        # Direct call is much faster than model.predict() for a single image,
        # which matters for the live camera; the lock keeps TF calls serialized.
        with self._infer_lock:
            probs = np.asarray(model(batch, training=False))[0]
        idx = int(np.argmax(probs))
        return Prediction(
            class_name=CLASS_NAMES[idx],
            confidence=float(probs[idx]),
            image_size=img.size,
            probabilities={name: float(p) for name, p in zip(CLASS_NAMES, probs)},
        )

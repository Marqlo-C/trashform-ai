"""JSON API, mounted under /api."""
from __future__ import annotations

import logging
from datetime import datetime, timezone

from flask import Blueprint, current_app, jsonify, request
from werkzeug.exceptions import BadRequest, NotFound

from ..materials import MATERIAL_MAPPING, SLUG_TO_CLASS, material_slug
from ..services.classifier import InvalidImageError
from ..services.impact import calculate_impact, estimate_size
from ..services.location import resolve_location

logger = logging.getLogger(__name__)
bp = Blueprint('api', __name__, url_prefix='/api')

ALLOWED_EXTENSIONS = {'jpg', 'jpeg', 'png', 'webp', 'gif', 'bmp'}


def _services():
    return current_app.extensions['trashform']


def _material_payload(class_name: str) -> dict:
    m = MATERIAL_MAPPING[class_name]
    return {
        'slug': material_slug(class_name),
        'name': m['display_name'],
        'icon': m['icon'],
        'category': m['category'],
        'refund_potential': m['refund_potential'],
    }


@bp.get('/health')
def health():
    svc = _services()
    return jsonify({
        'status': 'ok',
        'model_loaded': svc.classifier.ready,
        'claude_enabled': svc.advisor.enabled,
        'time': datetime.now(timezone.utc).isoformat(timespec='seconds'),
    })


@bp.get('/materials')
def materials():
    return jsonify([_material_payload(name) for name in MATERIAL_MAPPING])


def _read_upload(field: str = 'image') -> bytes:
    upload = request.files.get(field)
    if upload is None or not upload.filename:
        raise BadRequest('Attach an image in the "image" field.')
    ext = upload.filename.rsplit('.', 1)[-1].lower() if '.' in upload.filename else ''
    if ext not in ALLOWED_EXTENSIONS:
        raise BadRequest(f'Unsupported file type. Use one of: {", ".join(sorted(ALLOWED_EXTENSIONS))}.')
    return upload.read()


def _classify(image_bytes: bytes):
    try:
        return _services().classifier.predict(image_bytes)
    except InvalidImageError as exc:
        raise BadRequest(str(exc)) from exc


def _alternatives(prediction) -> list[dict]:
    top = sorted(prediction.probabilities.items(), key=lambda kv: -kv[1])[:3]
    return [
        {'slug': material_slug(n), 'name': MATERIAL_MAPPING[n]['display_name'], 'confidence': round(p, 4)}
        for n, p in top
    ]


@bp.post('/classify')
def classify():
    """Fast path for the live camera: classification only, nothing recorded, no Claude calls."""
    prediction = _classify(_read_upload())
    return jsonify({
        'material': _material_payload(prediction.class_name),
        'confidence': round(prediction.confidence, 4),
        'alternatives': _alternatives(prediction),
    })


@bp.post('/predict')
def predict():
    svc = _services()
    prediction = _classify(_read_upload())

    class_name = prediction.class_name
    material = MATERIAL_MAPPING[class_name]
    size = estimate_size(prediction.image_size, class_name)
    impact = calculate_impact(class_name, size)
    form = request.form
    location = resolve_location(
        form.get('location'), use_ip=svc.config.use_ip_geolocation,
        region=form.get('region'), lat=form.get('lat'), lng=form.get('lng'),
    )

    svc.analytics.record(
        material=material['display_name'],
        category=material['category'],
        impact=impact,
        location=location.label,
    )

    return jsonify({
        'material': _material_payload(class_name),
        'confidence': round(prediction.confidence, 4),
        'alternatives': _alternatives(prediction),
        'impact': impact,
        'guidance': svc.advisor.tips(class_name),
        'centers': svc.advisor.recycling_centers(class_name, location),
        'location': location.to_dict(),
    })


@bp.get('/centers/<slug>')
def centers(slug: str):
    class_name = SLUG_TO_CLASS.get(slug)
    if class_name is None:
        raise NotFound(f'Unknown material "{slug}".')
    svc = _services()
    args = request.args
    location = resolve_location(
        args.get('city'), use_ip=svc.config.use_ip_geolocation,
        region=args.get('region'), lat=args.get('lat'), lng=args.get('lng'),
    )
    return jsonify({
        'material': _material_payload(class_name),
        'location': location.to_dict(),
        'centers': svc.advisor.recycling_centers(class_name, location),
    })


@bp.post('/feedback')
def feedback():
    body = request.get_json(silent=True) or {}
    predicted, actual = body.get('predicted'), body.get('actual')
    if predicted not in SLUG_TO_CLASS or actual not in SLUG_TO_CLASS:
        raise BadRequest('"predicted" and "actual" must be material slugs from /api/materials.')
    confidence = body.get('confidence')
    if confidence is not None and not isinstance(confidence, (int, float)):
        raise BadRequest('"confidence" must be a number.')
    _services().feedback.add(predicted=predicted, actual=actual, confidence=confidence)
    return jsonify(_services().feedback.summary()), 201


@bp.get('/feedback')
def feedback_summary():
    return jsonify(_services().feedback.summary())


@bp.get('/analytics')
def analytics():
    return jsonify(_services().analytics.summary())


@bp.delete('/analytics')
def reset_analytics():
    _services().analytics.reset()
    _services().feedback.reset()
    return '', 204

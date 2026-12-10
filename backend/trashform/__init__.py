"""Trashform: identify an item from a photo and learn how to dispose of it."""
from __future__ import annotations

import logging
from dataclasses import dataclass

from flask import Flask, jsonify, send_from_directory
from werkzeug.exceptions import HTTPException

from .config import Config
from .services.advisor import Advisor
from .services.analytics import AnalyticsStore
from .services.classifier import Classifier, KerasClassifier
from .services.feedback import FeedbackStore

__version__ = '2.0.0'


@dataclass
class Services:
    config: Config
    classifier: Classifier
    advisor: Advisor
    analytics: AnalyticsStore
    feedback: FeedbackStore


def create_app(config: Config | None = None, *, classifier: Classifier | None = None,
               advisor: Advisor | None = None) -> Flask:
    """Application factory. Tests pass fakes for the classifier and advisor."""
    config = config or Config.from_env()
    logging.basicConfig(level=logging.INFO, format='%(asctime)s %(levelname)s %(name)s: %(message)s')

    app = Flask(__name__, static_folder=None)
    app.config['MAX_CONTENT_LENGTH'] = config.max_upload_mb * 1024 * 1024
    app.extensions['trashform'] = Services(
        config=config,
        classifier=classifier or KerasClassifier(config.model_path),
        advisor=advisor or Advisor(config.claude_api_key, config.claude_model),
        analytics=AnalyticsStore(config.analytics_file),
        feedback=FeedbackStore(config.feedback_file),
    )

    from .api.routes import bp

    app.register_blueprint(bp)

    @app.errorhandler(HTTPException)
    def http_error(exc: HTTPException):
        return jsonify({'error': exc.description, 'status': exc.code}), exc.code

    @app.errorhandler(Exception)
    def unexpected_error(exc: Exception):
        app.logger.exception('Unhandled error')
        return jsonify({'error': 'Something went wrong on our side.', 'status': 500}), 500

    # Serve the built React app (frontend/dist) for every non-API path.
    dist = config.frontend_dist

    @app.get('/', defaults={'path': ''})
    @app.get('/<path:path>')
    def frontend(path: str):
        if path.startswith('api/'):
            return jsonify({'error': 'Not found', 'status': 404}), 404
        if not dist.is_dir():
            return jsonify({
                'error': 'Frontend not built. Run `npm run build` in frontend/, '
                         'or use the Vite dev server on port 5173.',
            }), 503
        target = dist / path
        if path and target.is_file():
            return send_from_directory(dist, path)
        return send_from_directory(dist, 'index.html')

    return app

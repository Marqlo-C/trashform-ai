"""Adapts the handlers to Python's built-in BaseHTTPRequestHandler, the interface
Vercel's Python runtime expects (a module-level `handler` class)."""
from __future__ import annotations

import json
from http.server import BaseHTTPRequestHandler

from . import handlers

MAX_BODY = 8 * 1024
_services = None


def services() -> handlers.Services:
    global _services  # reused across requests while the instance stays warm
    if _services is None:
        _services = handlers.from_env()
    return _services


class JSONHandler(BaseHTTPRequestHandler):
    def _send(self, status: int, body: dict) -> None:
        data = json.dumps(body).encode()
        self.send_response(status)
        self.send_header('Content-Type', 'application/json')
        self.send_header('Cache-Control', 'no-store')
        self.send_header('Content-Length', str(len(data)))
        self.end_headers()
        self.wfile.write(data)

    def client_ip(self) -> str:
        forwarded = self.headers.get('x-forwarded-for', '')
        return forwarded.split(',')[0].strip() or self.headers.get('x-real-ip', '') or self.client_address[0]

    def read_json(self):
        length = int(self.headers.get('content-length') or 0)
        if length > MAX_BODY:
            return None
        try:
            return json.loads(self.rfile.read(length) or b'null')
        except ValueError:
            return None

    def log_message(self, *args) -> None:  # keep serverless logs quiet
        pass


class HealthHandler(JSONHandler):
    def do_GET(self):
        self._send(*handlers.health(services()))


class AdviseHandler(JSONHandler):
    def do_POST(self):
        self._send(*handlers.advise(services(), self.read_json(), self.client_ip()))

    def do_GET(self):
        self._send(405, {'error': 'Use POST.', 'status': 405})

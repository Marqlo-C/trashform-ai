"""End-to-end over real HTTP, through the same router start.sh uses."""
import json
import sys
import threading
import urllib.request
from http.server import ThreadingHTTPServer
from pathlib import Path

import pytest

sys.path.insert(0, str(Path(__file__).resolve().parents[2] / 'scripts'))


@pytest.fixture
def server(monkeypatch):
    monkeypatch.delenv('CLAUDE_API_KEY', raising=False)
    monkeypatch.delenv('ANTHROPIC_API_KEY', raising=False)
    import serve
    from trashform import http as tf_http

    tf_http._services = None
    srv = ThreadingHTTPServer(('127.0.0.1', 0), lambda *a: serve.Router(*a))
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    yield f'http://127.0.0.1:{srv.server_address[1]}'
    srv.shutdown()


def request(url, body=None):
    data = json.dumps(body).encode() if body is not None else None
    req = urllib.request.Request(url, data=data, headers={'Content-Type': 'application/json'})
    try:
        with urllib.request.urlopen(req) as res:
            return res.status, json.loads(res.read())
    except urllib.error.HTTPError as err:
        return err.code, json.loads(err.read())


def test_health(server):
    assert request(f'{server}/api/health') == (200, {'status': 'ok', 'claude_enabled': False})


def test_advise_round_trip(server):
    status, body = request(f'{server}/api/advise', {'material': 'battery', 'city': 'Seattle'})
    assert status == 200
    assert body['guidance']['source'] == 'fallback'
    assert body['location']['label'] == 'Seattle, Washington'


def test_bad_json_and_unknown_routes(server):
    assert request(f'{server}/api/advise', 'not an object')[0] == 400
    assert request(f'{server}/api/nope')[0] == 404


def test_serves_the_built_frontend_with_spa_fallback(server, tmp_path, monkeypatch):
    import serve

    (tmp_path / 'index.html').write_text('<h1>Trashform</h1>')
    monkeypatch.setattr(serve, 'DIST', tmp_path)
    for path in ('/', '/some/client/route'):
        with urllib.request.urlopen(f'{server}{path}') as res:
            assert b'Trashform' in res.read()

"""Run Trashform locally, laid out like the Vercel deployment.

    python scripts/serve.py          -> http://127.0.0.1:9000

Serves the built frontend (frontend/dist) and routes /api/* to the same
handlers the Vercel functions use. With `npm run dev`, Vite proxies /api here.
"""
import os
import sys
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
DIST = ROOT / 'frontend' / 'dist'
sys.path.insert(0, str(ROOT / 'backend'))

from trashform.http import AdviseHandler, HealthHandler, JSONHandler  # noqa: E402


def load_dotenv(path: Path) -> None:
    if path.is_file():
        for line in path.read_text().splitlines():
            if '=' in line and not line.lstrip().startswith('#'):
                key, value = line.split('=', 1)
                os.environ.setdefault(key.strip(), value.strip().strip('"\''))


class Router(JSONHandler, SimpleHTTPRequestHandler):
    routes = {'/api/health': HealthHandler, '/api/advise': AdviseHandler}

    def __init__(self, *args, **kwargs):
        SimpleHTTPRequestHandler.__init__(self, *args, directory=str(DIST), **kwargs)

    def _api(self, method: str):
        target = self.routes.get(self.path.split('?')[0])
        if not target or not hasattr(target, method):
            return self._send(404, {'error': 'Not found', 'status': 404})
        return getattr(target, method)(self)

    def do_GET(self):
        if self.path.startswith('/api/'):
            return self._api('do_GET')
        if not DIST.is_dir():
            return self._send(503, {'error': 'Frontend not built. Run: cd frontend && npm run build'})
        # Single-page app: unknown paths get index.html, like the Vercel rewrite
        if not (DIST / self.path.split('?')[0].lstrip('/')).is_file():
            self.path = '/index.html'
        return SimpleHTTPRequestHandler.do_GET(self)

    def do_POST(self):
        return self._api('do_POST')

    def end_headers(self):
        if self.path.startswith('/model/'):
            self.send_header('Cache-Control', 'public, max-age=604800')
        super().end_headers()


if __name__ == '__main__':
    load_dotenv(ROOT / '.env')
    port = int(os.getenv('PORT', '9000'))
    claude = 'on' if (os.getenv('CLAUDE_API_KEY') or os.getenv('ANTHROPIC_API_KEY')) else 'off (offline tips)'
    print(f'Trashform on http://127.0.0.1:{port}  ·  Claude {claude}  ·  Ctrl+C to stop')
    ThreadingHTTPServer(('127.0.0.1', port), Router).serve_forever()

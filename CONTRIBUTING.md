# Contributing to Trashform

This guide covers local development, tests, the project layout and retraining the model. For what the app does and how to run it, see the [README](README.md).

## Architecture in one minute

```
frontend/        React + TypeScript. Classification (TF.js), impact math and stats all run here.
api/             Vercel Python functions: advise.py, health.py (thin wrappers)
backend/         The Python package those functions use, plus its tests
shared/          materials.json and tips.json, read by both TypeScript and Python
scripts/serve.py Local server: serves frontend/dist and routes /api/* like Vercel
ml/              Training, single-image prediction, and the TF.js export
```

There is no Flask server anymore; see [the decision record](docs/decisions/0001-browser-inference-and-serverless-api.md) for why.

## Development setup

Run the API and the Vite dev server (hot reload) in two terminals:

```bash
# Terminal 1: Python API on :9000 (add CLAUDE_API_KEY to .env for Claude)
pip install -r requirements.txt
python scripts/serve.py

# Terminal 2: UI on :5173, proxies /api to :9000
cd frontend
npm install
npm run dev
```

`./start.sh` instead builds the frontend and serves everything from `:9000`, the
same layout as production. If you use the Vercel CLI, `vercel dev` works too.

## Tests and linting

The Python tests fake Claude, and the frontend tests fake the model, so neither
needs an API key or TensorFlow:

```bash
pip install -r requirements-dev.txt
pytest --cov=trashform     # 32 tests
ruff check backend api scripts

cd frontend
npm test                   # 40 tests: impact model, stats, API client, upload flow, guide search
npm run lint
npm run typecheck
npm run build
```

GitHub Actions ([.github/workflows/ci.yml](.github/workflows/ci.yml)) runs all of these on every push and pull request, on Python 3.10, 3.11 and 3.12.

## Project layout

```
api/
  advise.py            POST /api/advise
  health.py            GET  /api/health
backend/
  trashform/
    handlers.py        Request logic as plain functions: (status, body)
    http.py            Adapts handlers to BaseHTTPRequestHandler (Vercel's interface)
    advisor.py         One Claude call for tips + drop-offs, with offline fallbacks
    location.py        City and coordinates from the browser
    ratelimit.py       Per-client rate limit and response cache
    catalog.py         Reads shared/*.json
  tests/
frontend/
  public/model/        The exported TF.js model (model.json + weights)
  src/lib/model.ts     Loads TF.js and the model, classifies pixels
  src/lib/impact.ts    CO2, energy and water estimates
  src/lib/store.ts     Stats and feedback in localStorage
  src/lib/api.ts       Ties it together; the only file that calls /api
  src/components/      UI sections
  src/data/            Item guide, bins and myths
shared/                materials.json, tips.json
ml/
  train.py             Transfer-learning training script
  predict.py           Classify one image from the command line
  export_tfjs.py       Keras .h5 -> TF.js, no TensorFlow needed
models/
  best_garbage_model.h5
```

## Retraining the model

Put the dataset at `split_garbage_dataset/training/<class>/` and `split_garbage_dataset/testing/<class>/`, with one folder per class. Folder names must match the `modelClass` values in `shared/materials.json`: Keras orders outputs alphabetically by folder name, and both the browser and a test rely on that order. Then, from the repository root:

```bash
pip install -r ml/requirements.txt
python ml/train.py                     # writes models/best_garbage_model.h5
python ml/predict.py path/to/photo.jpg
python ml/export_tfjs.py               # writes frontend/public/model/
```

Preprocessing in `frontend/src/lib/model.ts` must match training (MobileNetV2 `preprocess_input`: pixels scaled to [-1, 1]). If you change one, change the other.

## Editing the item guide

Items live in `frontend/src/data/guide.ts`. Each needs a unique `name`, a `bin`, a one-line `note`, and optionally a Lucide `icon` (items without one show their initials), `aliases` (other names people search for) and a `mistake`. `npm test` checks names are unique and bins are valid. Keep advice to what typical US curbside programs do, since the UI already tells people their city may differ.

## Commits

Keep commits focused, and run the checks above before pushing.

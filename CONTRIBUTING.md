# Contributing to Trashform

This guide covers local development, tests, the project layout and retraining the model. For what the app does and how to run it, see the [README](README.md).

## Development setup

Run the API and the Vite dev server (hot reload) in two terminals:

```bash
# Terminal 1: API on :9000
python3 -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt
FLASK_DEBUG=1 python backend/run.py

# Terminal 2: UI on :5173, proxies /api to :9000
cd frontend
npm install
npm run dev
```

`./start.sh` serves the production build from Flask instead, and rebuilds it whenever files in `frontend/src`, `frontend/public` or `frontend/index.html` change.

## Tests and linting

The backend tests swap TensorFlow and Claude for fakes, so they don't need either installed:

```bash
pip install -r requirements-dev.txt
pytest --cov=trashform     # 66 tests
ruff check backend

cd frontend
npm test                   # Vitest + Testing Library, 13 tests
npm run lint
npm run typecheck
npm run build
```

GitHub Actions ([.github/workflows/ci.yml](.github/workflows/ci.yml)) runs all of these on every push and pull request, on Python 3.10, 3.11 and 3.12.

## Project layout

```
backend/
  trashform/
    __init__.py        App factory, error handling, serves the built UI
    config.py          Settings from the environment and .env
    materials.py       Material catalogue and carbon factors
    api/routes.py      /api endpoints
    services/          classifier, impact, advisor (Claude), location, analytics, feedback
  tests/               pytest suite with a fake model and fake Claude client
  run.py               Entry point
frontend/
  src/components/      UI sections (Hero, Uploader, LiveCamera, Results, BinGuide, SortGame, ...)
  src/data/            Item guide, bins and myths (plain data, no API needed)
  src/lib/             API client, types, formatting, theme
ml/
  train.py             Transfer-learning training script
  predict.py           Classify one image from the command line
models/
  best_garbage_model.h5
```

New services follow the same pattern: a class in `backend/trashform/services/`, created in `create_app()`, with a fake injected in `tests/conftest.py`.

## Retraining the model

Put the dataset at `split_garbage_dataset/training/<class>/` and `split_garbage_dataset/testing/<class>/`, with one folder per class. The folder names must match the keys in `backend/trashform/materials.py`, since the model's output order is the alphabetical order of those folders. Then, from the repository root:

```bash
pip install -r ml/requirements.txt
python ml/train.py                     # writes models/best_garbage_model.h5
python ml/predict.py path/to/photo.jpg
```

Inference preprocessing in `services/classifier.py` must match training (MobileNetV2 `preprocess_input`, pixels scaled to [-1, 1]). If you change one, change the other.

## Editing the item guide

Items live in `frontend/src/data/guide.ts`. Each needs a unique `name`, an `emoji`, a `bin`, a one-line `note`, and optionally `aliases` (other names people search for) and a `mistake`. `npm test` checks names are unique and bins are valid. Keep advice to what typical US curbside programs do, since the UI already tells people their city may differ.

## Commits

Keep commits focused, and run the checks above before pushing.

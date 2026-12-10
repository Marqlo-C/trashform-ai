<p align="center">
  <img src="docs/logo.svg" alt="" width="96">
</p>

<h1 align="center">Trashform</h1>

<p align="center">
  <strong>Snap a photo of anything you're about to throw away. Trashform tells you what it's made of,<br>which bin it belongs in, where to take it, and how much carbon you save by getting it right.</strong>
</p>

<p align="center">
  <a href="https://github.com/Marqlo-C/trashform-ai/actions/workflows/ci.yml"><img src="https://github.com/Marqlo-C/trashform-ai/actions/workflows/ci.yml/badge.svg" alt="CI"></a>
  <img src="https://img.shields.io/badge/Python-3.10+-3776AB?logo=python&logoColor=white" alt="Python">
  <img src="https://img.shields.io/badge/TensorFlow-MobileNetV2-FF6F00?logo=tensorflow&logoColor=white" alt="TensorFlow">
  <img src="https://img.shields.io/badge/Flask-3-000000?logo=flask&logoColor=white" alt="Flask">
  <img src="https://img.shields.io/badge/React-18-61DAFB?logo=react&logoColor=black" alt="React">
  <img src="https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&logoColor=white" alt="TypeScript">
  <img src="https://img.shields.io/badge/Claude-API-D97757?logo=anthropic&logoColor=white" alt="Claude API">
</p>

<p align="center">
  <img src="docs/screenshots/hero.jpg" alt="Trashform home page" width="900">
</p>

## Features

- **Material recognition.** A MobileNetV2 network, fine-tuned with transfer learning, sorts a photo into 10 classes: battery, organic, cardboard, textiles, glass, metal, paper, plastic, footwear, and general waste. It shows its confidence and runner-up guesses.
- **Live camera mode.** Point your camera at an item and the label updates a few times a second; brackets lock on when the answer is stable, then one tap runs the full analysis. Frames are downscaled and classified on a lightweight endpoint, and nothing is stored.
- **Clear disposal verdict.** Each class maps to recyclable, compostable, donate, hazardous, or landfill, in plain language.
- **Local guidance from Claude.** Nearby drop-off locations (linked to Google Maps) and practical, material-specific tips. Without an API key, the app falls back to built-in guidance instead of failing.
- **Impact estimates.** CO₂, driving miles, energy, and water saved, using EPA and Carbon Trust factors scaled by the item's estimated size.
- **Feedback loop.** "Did we get it right?" on every result. Corrections are saved as labels only (never the photo) and power a model report card with real-world accuracy and the most common mix-ups.
- **Personal dashboard.** Running totals, a breakdown by material, recent history, yearly projections, and achievements.
- **"Which bin?" guide.** Search 40+ everyday items that trip people up (pizza boxes, coffee cups, batteries) and filter by bin. Works with no photo and no AI.
- **Sorting game.** Eight random items, five bins, number-key shortcuts, streaks and a saved best score.
- **Crafted UI.** A scroll-driven story, a dot-grid background that reacts to your cursor and ripples on results, count-up stats, and System / Light / Dark themes with a circular reveal transition. Responsive, keyboard-accessible, and respects reduced-motion settings.

<p align="center">
  <img src="docs/screenshots/result.jpg" alt="Classification result with impact, guidance and drop-off locations" width="900">
</p>

## Architecture

```mermaid
flowchart LR
    subgraph Browser
      UI[React + TypeScript UI]
    end
    subgraph Flask API
      R[/api routes/] --> C[Classifier<br/>MobileNetV2]
      R --> I[Impact model]
      R --> A[Advisor<br/>Claude API]
      R --> L[Location<br/>city or IP]
      R --> S[(Analytics<br/>JSON store)]
    end
    UI -- "POST /api/predict (photo)" --> R
    R -- "material · impact · tips · centers" --> UI
```

The backend is a Flask app factory with each concern in its own service, so the model and the Claude client can be swapped for fakes in tests. TensorFlow loads once at startup. Images are processed in memory and never written to disk.

## Quick start

**Requirements:** Python 3.10+, Node.js 18+, and optionally an [Anthropic API key](https://console.anthropic.com/).

```bash
git clone https://github.com/Marqlo-C/trashform-ai.git
cd trashform-ai
./start.sh
```

`start.sh` creates a virtual environment, installs dependencies, builds the frontend on first run, asks for your API key, and starts the app at **http://localhost:9000**.

### Development

Run the API and the Vite dev server (with hot reload) in two terminals:

```bash
# Terminal 1: API on :9000
source .venv/bin/activate
FLASK_DEBUG=1 python backend/run.py

# Terminal 2: UI on :5173, proxies /api to :9000
cd frontend
npm install
npm run dev
```

### Configuration

Copy `.env.example` to `.env`. Every setting is optional.

| Variable         | Default             | Purpose                                         |
| ---------------- | ------------------- | ----------------------------------------------- |
| `CLAUDE_API_KEY` | none                | Turns on drop-off lookups and AI tips           |
| `CLAUDE_MODEL`   | `claude-sonnet-5-5` | Claude model to call                            |
| `PORT` / `HOST`  | `9000` / `127.0.0.1`| Where the server listens                        |
| `MAX_UPLOAD_MB`  | `10`                | Largest accepted upload                         |
| `IP_GEOLOCATION` | `1`                 | Set to `0` to skip IP lookup when no city given |

## API

| Method   | Route                         | Description                                                     |
| -------- | ----------------------------- | --------------------------------------------------------------- |
| `POST`   | `/api/predict`                | Full analysis of an image (`multipart/form-data`: `image`, optional `location`) |
| `POST`   | `/api/classify`               | Classification only, for the live camera (nothing recorded)     |
| `POST`   | `/api/feedback`               | Record a correction: `{"predicted", "actual", "confidence"}`    |
| `GET`    | `/api/feedback`               | Accuracy and most common confusions from feedback               |
| `GET`    | `/api/centers/<material>`     | Drop-off locations for a material (`?city=` optional)           |
| `GET`    | `/api/materials`              | All supported materials                                         |
| `GET`    | `/api/analytics`              | Totals, breakdowns, achievements, projections                   |
| `DELETE` | `/api/analytics`              | Clear history and feedback                                      |
| `GET`    | `/api/health`                 | Server, model and Claude status                                 |

Errors are always JSON: `{"error": "...", "status": 400}`.

<details>
<summary>Example response from <code>/api/predict</code></summary>

```json
{
  "material": { "slug": "cardboard", "name": "Cardboard", "icon": "📦", "category": "recyclable" },
  "confidence": 0.962,
  "alternatives": [{ "slug": "paper", "name": "Paper", "confidence": 0.031 }],
  "impact": { "estimated_size": "small", "total_impact_kg": 0.063, "car_miles_equivalent": 0.16, "energy_saved_kwh": 0.09, "water_saved_liters": 2 },
  "guidance": { "tip": "…", "action": "…", "best_practice": "…", "source": "claude" },
  "centers": [{ "name": "…", "address": "…", "hours": "…", "source": "claude" }],
  "location": { "city": "Davis", "region": "California", "label": "Davis, California" }
}
```
</details>

## Testing

```bash
pip install -r requirements-dev.txt
pytest --cov=trashform     # 66 tests, no TensorFlow needed
ruff check backend

cd frontend
npm test                   # Vitest + Testing Library
npm run lint && npm run typecheck
```

GitHub Actions runs everything on every push, on Python 3.10–3.12.

## Project structure

```
trashform/
├── backend/
│   ├── trashform/
│   │   ├── __init__.py          # App factory, error handling, serves the UI
│   │   ├── config.py            # Settings from env / .env
│   │   ├── materials.py         # Material catalogue and carbon factors
│   │   ├── api/routes.py        # /api endpoints
│   │   └── services/            # classifier · impact · advisor · location · analytics
│   ├── tests/                   # pytest suite with fake model and fake Claude
│   └── run.py                   # Entry point
├── frontend/
│   ├── src/components/          # Nav, Hero, Uploader, Results, ImpactDashboard, …
│   ├── src/lib/                 # API client, types, formatters
│   └── public/                  # Logo and favicon
├── ml/
│   ├── train.py                 # Transfer-learning training script
│   └── predict.py               # Classify one image from the command line
├── models/best_garbage_model.h5 # Trained weights
├── .github/workflows/ci.yml
└── start.sh
```

## Training the model

Put the dataset in `split_garbage_dataset/{training,testing}/<class>/` and run:

```bash
pip install -r ml/requirements.txt
python ml/train.py          # saves models/best_garbage_model.h5
python ml/predict.py path/to/photo.jpg
```

## Impact dashboard

<p align="center">
  <img src="docs/screenshots/impact.jpg" alt="Impact dashboard" width="800">
</p>

## Team

Built by [Aktan Azat](https://github.com/aktanazat) and [Marq Lott](https://marqlo-c.github.io).

Impact figures are estimates; always follow your local recycling rules.

<p align="center">
  <img src="docs/logo.svg" alt="" width="88">
</p>

<h1 align="center">Trashform</h1>

<p align="center">
  Point your camera at something you're about to throw away. Trashform tells you which bin it goes in,<br>
  where to drop it off nearby, and how much CO₂ you keep out of the air by getting it right.
</p>

<p align="center">
  <a href="https://github.com/Marqlo-C/trashform-ai/actions/workflows/ci.yml"><img src="https://github.com/Marqlo-C/trashform-ai/actions/workflows/ci.yml/badge.svg" alt="CI"></a>
  <img src="https://img.shields.io/badge/Python-3.10+-3776AB?logo=python&logoColor=white" alt="Python 3.10+">
  <img src="https://img.shields.io/badge/TensorFlow-MobileNetV2-FF6F00?logo=tensorflow&logoColor=white" alt="TensorFlow">
  <img src="https://img.shields.io/badge/React-18-61DAFB?logo=react&logoColor=black" alt="React">
  <img src="https://img.shields.io/badge/TensorFlow.js-in--browser-FF6F00?logo=tensorflow&logoColor=white" alt="TensorFlow.js">
  <img src="https://img.shields.io/badge/Claude-API-D97757?logo=anthropic&logoColor=white" alt="Claude API">
  <img src="https://img.shields.io/badge/Vercel-serverless_Python-000000?logo=vercel&logoColor=white" alt="Vercel">
</p>

<p align="center">
  <img src="docs/screenshots/hero.jpg" alt="Trashform home page with the upload and live camera panel" width="900">
</p>

## Run it

**Live demo:** _add your Vercel URL here after deploying_ · You need Node.js 18+ and Python 3.10+ to run it locally.

```bash
git clone https://github.com/Marqlo-C/trashform-ai.git
cd trashform-ai
./start.sh
```

Open **http://localhost:9000**. The first run builds the frontend, which takes about a minute. To turn on Claude's drop-off lookups and tips, copy `.env.example` to `.env` and add an [Anthropic API key](https://console.anthropic.com/); without one, everything else works and tips come from built-in guidance.

### Deploy your own

The repo is set up for [Vercel](https://vercel.com) as-is: the frontend deploys as a static site and `api/*.py` as Python serverless functions.

1. On vercel.com, **Add New → Project** and import this repository. Leave the settings alone; `vercel.json` configures the build.
2. Under **Settings → Environment Variables**, add `CLAUDE_API_KEY` (optional).
3. Deploy. Every push to `main` redeploys.

Set a monthly spend limit in the Anthropic Console too: the API's rate limits are per serverless instance, so they stop runaway clients but aren't a hard cap.

## What you can do

**Identify an item.** Drop, paste (⌘V) or pick a photo, or switch to **live cam**: the label updates about three times a second, the brackets lock on when the answer holds steady, and the shutter button runs the full analysis. The model runs **in your browser**, so photos never leave your device.

<p align="center">
  <img src="docs/screenshots/result.jpg" alt="Result for a cardboard box: recyclable, impact estimates, guidance and drop-off locations" width="900">
</p>

Allow location when asked (or type a city) to get drop-offs near you. Each result shows:

| | |
| --- | --- |
| **Material** | One of 10 classes (battery, organic, cardboard, textiles, glass, metal, paper, plastic, footwear, general waste), with confidence and runner-up guesses |
| **Verdict** | Recycle, compost, trash, special drop-off, or donate |
| **Impact** | CO₂, driving miles, energy and water saved, scaled by the item's estimated size |
| **What to do** | Prep steps and tips (from Claude, or built-in guidance without a key) |
| **Where to take it** | Nearby drop-off spots for your city, linked to Google Maps |
| **Did we get it right?** | Your answer feeds a model report card with real-world accuracy |

When the model isn't sure, it says so instead of guessing: below 90% confidence, or when two materials are close, it asks you to pick from its top three, and a nearly blank frame is reported as "doesn't look like something I know". Your pick updates the result and is logged as feedback. In live mode the viewfinder only locks on to confident answers.

**Look it up without a photo.** A searchable guide of 73 everyday items, filterable by bin. It forgives typos (`pzza` finds pizza box), and each item shows the common mistake people make with it. Below it, six recycling myths flip over to show the facts.

<p align="center">
  <img src="docs/screenshots/guide.jpg" alt="Item guide searching 'pzza' with the pizza box entry expanded" width="900">
</p>

**Test yourself.** A sorting game: 8 items, 5 bins, number keys 1–5 to answer, with streaks and a saved best score.

**Track your impact.** Running totals, a breakdown by material, achievements, and how accurate the model has been on your items. Your history is stored in your browser, so each visitor sees only their own.

Theme follows your system by default; switch between System, Light and Dark in the top bar.

## Configuration

All optional. Use `.env` locally, or Vercel's environment variables when deployed.

| Variable | Default | Effect |
| --- | --- | --- |
| `CLAUDE_API_KEY` | none | Turns on Claude drop-off lookups and tips |
| `CLAUDE_MODEL` | `claude-sonnet-5-5` | Claude model to use |
| `RATE_LIMIT_PER_10_MIN` | `20` | Claude calls per visitor per 10 minutes, per instance; beyond that, built-in tips |
| `PORT` | `9000` | Local server port |

## How it works

```mermaid
flowchart LR
    subgraph Browser
      UI[React app] --> CV[MobileNetV2<br/>TensorFlow.js]
      UI --> IM[Impact model]
      UI --> ST[(localStorage<br/>stats + feedback)]
    end
    subgraph Vercel
      FN[Python function<br/>/api/advise] --> CL[Claude API]
    end
    UI -- material + city --> FN
    FN -- tips + drop-offs --> UI
```

- **Classification happens on-device.** A MobileNetV2 network, fine-tuned with transfer learning on 10 waste categories, is exported to TensorFlow.js (3 MB after 8-bit quantization) and runs in the browser. No photo is ever uploaded, and the live camera is fast because there's no network round-trip.
- **Python serves the open-ended part.** One serverless function sends the material and city to Claude in a single call and returns tips plus up to three nearby drop-offs. It caches repeat questions, rate-limits each client, caps everything it passes along, and falls back to built-in guidance on any failure.
- **One source of truth.** The 10 materials, their carbon factors and the offline tips live in `shared/`, read by both the TypeScript and the Python code.

### When the model doesn't know

The classifier scores over 90% on held-out images from its training set, but that set only contains waste, and the model has no "none of these" answer. Shown a face or a blank wall, it still picks one of its 10 classes, often with 84–99% confidence. Brown things drift toward cardboard.

Rather than retrain, the app checks how much to trust each answer:

| Test image | Model alone | With the checks |
| --- | --- | --- |
| Cardboard box (real photo) | Cardboard, 99% | Cardboard ✓ |
| Drawn brown face | Textiles, 84% | "Not sure": pick Textiles, Paper or Footwear |
| Plain gray frame | Organic Waste, 84% | "Doesn't look like something I know" |
| Blank wall | Metal | "Doesn't look like something I know" |

<p align="center">
  <img src="docs/screenshots/uncertain.jpg" alt="A drawn brown face: instead of a confident verdict, the app says it isn't sure and offers Textiles, Paper or Footwear to pick from" width="800">
</p>

- **Confidence bar:** a verdict needs at least 90% and a 30-point lead over the runner-up; otherwise you pick from the top three.
- **Blank-frame check:** if brightness barely varies across the image, it's treated as unknown however confident the model is.
- **Mirror averaging:** each photo is also classified flipped, and the two answers are averaged.
- **Corrections count:** your pick replaces the result and is logged, feeding the model report card.

What this can't catch is a *confident* mistake on a real-world photo, such as a face scoring 95% cardboard. The real fix is retraining with an "other" class (photos of people, rooms and hands) plus hue augmentation, so color stops being a shortcut.

Why it's built this way, and what it replaced: [docs/decisions](docs/decisions/0001-browser-inference-and-serverless-api.md).

### API

The deployed site exposes two endpoints:

```bash
curl -X POST https://<your-app>.vercel.app/api/advise \
  -H 'Content-Type: application/json' \
  -d '{"material": "battery", "city": "Seattle"}'
```

| Method | Route | Purpose |
| --- | --- | --- |
| `POST` | `/api/advise` | `{"material", "city"?, "region"?, "lat"?, "lng"?}` → `guidance`, `centers`, `location` |
| `GET` | `/api/health` | Whether Claude is configured |

`material` is one of `battery`, `biological`, `cardboard`, `clothes`, `glass`, `metal`, `paper`, `plastic`, `shoes`, `trash`. Errors come back as JSON: `{"error": "...", "status": 400}`.

## Caveats

- **The model has blind spots.** It was trained on the [Kaggle Garbage Dataset](https://www.kaggle.com/datasets/sumn2u/garbage-classification-v2) (10 classes) and scores over 90% on held-out images from it, but it has no "not waste" class: it must pick one of the 10 for anything it sees. Faces, hands and furniture can come back as a confident-looking cardboard or textiles. The not-sure checks catch blank frames and split decisions, not every confident mistake. Retraining with an "other" class and color augmentation would address this.
- **Estimates, not measurements.** Impact numbers use published per-kilogram factors and a rough size guess from the photo.
- **Drop-off locations come from Claude** and can be out of date or wrong. Call ahead.
- **Local rules vary.** The guide and verdicts follow typical US curbside programs; your city may differ.
- **Location.** With your permission, the browser shares your position, rounded to about 100 m. It's turned into a city name by [BigDataCloud](https://www.bigdatacloud.com/)'s free reverse geocoder and used only to find drop-offs. Decline and you can type a city instead.
- **Privacy.** Photos and camera frames never leave your device. The API receives only the material name and your city or rounded coordinates, and stores nothing. Stats and feedback stay in your browser.
- **First load.** The model and TensorFlow.js (about 3.3 MB compressed) download once in the background and are then cached.

## Contributing

Development setup, tests, project layout and model training are in [CONTRIBUTING.md](CONTRIBUTING.md).

## Team

- [Marq Lott](https://marqlo-c.github.io): trained the MobileNetV2 classifier; current app, browser inference and API
- [Aktan Azat](https://github.com/aktanazat): original web app, Claude integration and impact estimates

## License

No license has been chosen yet, so all rights are reserved by the authors for now.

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
  <img src="https://img.shields.io/badge/Claude-API-D97757?logo=anthropic&logoColor=white" alt="Claude API">
</p>

<p align="center">
  <img src="docs/screenshots/hero.jpg" alt="Trashform home page with the upload and live camera panel" width="900">
</p>

## Run it

You need Python 3.10+ and Node.js 18+.

```bash
git clone https://github.com/Marqlo-C/trashform-ai.git
cd trashform-ai
./start.sh
```

Open **http://localhost:9000**. The first run sets up a virtual environment, installs dependencies and builds the frontend, so give it a few minutes. It also asks for an [Anthropic API key](https://console.anthropic.com/); press Enter to skip it, and everything except drop-off lookups and AI tips still works.

## What you can do

**Identify an item.** Drop, paste (⌘V) or pick a photo, or switch to **live cam**: the label updates a few times a second, the brackets lock on when the answer holds steady, and the shutter button runs the full analysis.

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

**Look it up without a photo.** A searchable guide of 73 everyday items, filterable by bin. It forgives typos (`pzza` finds pizza box), and each item shows the common mistake people make with it. Below it, six recycling myths flip over to show the facts.

<p align="center">
  <img src="docs/screenshots/guide.jpg" alt="Item guide searching 'pzza' with the pizza box entry expanded" width="900">
</p>

**Test yourself.** A sorting game: 8 items, 5 bins, number keys 1–5 to answer, with streaks and a saved best score.

**Track your impact.** Running totals, a breakdown by material, achievements, and how accurate the model has been on your items.

Theme follows your system by default; switch between System, Light and Dark in the top bar.

## Configuration

Copy `.env.example` to `.env`. Every setting is optional.

| Variable | Default | Effect |
| --- | --- | --- |
| `CLAUDE_API_KEY` | none | Turns on drop-off lookups and AI tips |
| `CLAUDE_MODEL` | `claude-sonnet-5-5` | Claude model to use |
| `PORT`, `HOST` | `9000`, `127.0.0.1` | Where the server listens |
| `MAX_UPLOAD_MB` | `10` | Largest accepted upload |
| `IP_GEOLOCATION` | `0` | `1` guesses the city from the server's public IP when the browser shares no location and no city is typed. Only useful when running locally; otherwise the default is Davis, CA |

## API

The web app is a client of a small JSON API, which you can call directly:

```bash
curl -F image=@bottle.jpg -F location=Seattle http://localhost:9000/api/predict
```

| Method | Route | Purpose |
| --- | --- | --- |
| `POST` | `/api/predict` | Full analysis: material, impact, guidance, drop-offs. Records the item in your stats. |
| `POST` | `/api/classify` | Material only, used by the live camera. Records nothing, calls no external service. |
| `GET` | `/api/centers/<material>?city=` | Drop-off locations for a material |
| `GET` | `/api/materials` | The 10 materials and their categories |
| `POST` / `GET` | `/api/feedback` | Submit `{"predicted", "actual", "confidence"}` / get accuracy and common mix-ups |
| `GET` / `DELETE` | `/api/analytics` | Your stats / clear stats and feedback |
| `GET` | `/api/health` | Server, model and Claude status |

Errors always come back as JSON: `{"error": "...", "status": 400}`.

## How it works

```mermaid
flowchart LR
    UI[React app] -- photo --> API[Flask API]
    API --> CV[MobileNetV2<br/>material classifier]
    API --> IM[Impact model<br/>EPA / Carbon Trust factors]
    API --> CL[Claude API<br/>drop-offs + tips]
    API --> ST[(Local JSON<br/>stats + feedback)]
    API -- result --> UI
```

A MobileNetV2 network, fine-tuned with transfer learning on 10 waste categories, does the classification. Claude handles the open-ended parts: finding real drop-off locations and writing material-specific advice.

## Caveats

- **Estimates, not measurements.** Impact numbers use published per-kilogram factors and a rough size guess from the photo.
- **Drop-off locations come from Claude** and can be out of date or wrong. Call ahead.
- **Local rules vary.** The guide and verdicts follow typical US curbside programs; your city may differ.
- **Location.** With your permission, the browser shares your position, rounded to about 100 m. It's turned into a city name by [BigDataCloud](https://www.bigdatacloud.com/)'s free reverse geocoder and used only to find drop-offs. Decline and you can type a city instead.
- **Privacy.** Photos and camera frames are processed in memory and never saved. Feedback stores labels only. Stats, which include the city of each item, live in `data/` on your machine.

## Contributing

Development setup, tests, project layout and model training are in [CONTRIBUTING.md](CONTRIBUTING.md).

## Team

Built by [Aktan Azat](https://github.com/aktanazat) and [Marq Lott](https://marqlo-c.github.io).

## License

No license has been chosen yet, so all rights are reserved by the authors for now.

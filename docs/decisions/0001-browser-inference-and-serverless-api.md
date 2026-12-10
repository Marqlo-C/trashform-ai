# 1. Run the model in the browser and replace Flask with a serverless Python API

**Status:** Accepted, December 2026

## Context

Until version 3, Trashform was a Flask app. One Python server did everything:
it loaded the TensorFlow model, classified uploaded photos, computed impact
estimates, called Claude, and kept everyone's stats in one JSON file.

That worked on a laptop but not as a public site:

- **Hosting.** TensorFlow needs about 1 GB of memory just to load, more than free
  hosting tiers allow, and far over the 250 MB limit for a serverless function.
- **Privacy and speed.** Every photo, and several camera frames a second in
  live mode, had to be uploaded before anything could be classified.
- **Shared state.** Stats lived in a single file on the server, so every visitor
  would have seen, and added to, the same "your impact" numbers.
- **Location.** The server looked up its *own* IP address to guess the visitor's
  city. Deployed, that would have been the data center's city for everyone.
  (Fixed separately with browser geolocation.)

## Decision

Split the work by where it belongs:

| Concern | Before (Flask) | After |
| --- | --- | --- |
| Classification | TensorFlow on the server | TensorFlow.js in the browser |
| Impact estimates | Python | TypeScript, in the browser |
| Stats and feedback | One JSON file on the server | `localStorage`, per visitor |
| Claude tips and drop-offs | Two Flask routes, two Claude calls | One Python serverless function, one Claude call |
| Materials and offline tips | Python dicts | JSON in `shared/`, read by both sides |

The Keras model is exported with `ml/export_tfjs.py`. It reads the `.h5` file
with h5py, translates the Keras 3 config to the Keras 2 form TF.js expects,
and quantizes weights to 8 bits (12 MB to 3 MB). The official
`tensorflowjs_converter` couldn't be used: it doesn't read Keras 3 files, and its
dependencies no longer install cleanly.

The Python API keeps its logic framework-free (`backend/trashform/handlers.py`
returns plain `(status, body)` tuples), so the same code runs as Vercel
functions (`api/*.py`), behind the local server (`scripts/serve.py`), and in tests.

Flask, the `/api/predict`, `/api/classify`, `/api/materials`, `/api/analytics`,
`/api/feedback` and `/api/centers` routes, and the server-side TensorFlow
dependency were removed. The last Flask version is commit `126beb4` in git
history.

## Consequences

**Better**

- Deploys to Vercel's free tier with no server to keep running.
- Photos never leave the device, and the live camera checks about three frames a
  second instead of fewer than two.
- Each visitor sees only their own history.
- One Claude call per result instead of two, with caching and per-client rate limits.

**Worse, or watch out for**

- The first visit downloads about 3.3 MB (TF.js plus weights) before the first
  classification; it loads in the background after the page renders and is cached.
- Inference speed now depends on the visitor's device. Recent phones and laptops
  handle it well; very old devices may take a second or two per photo.
- Rate limits live in each serverless instance's memory, so they stop runaway
  clients but aren't a global cap. A spend limit in the Anthropic Console is the
  real ceiling. A shared store (such as Vercel KV) would make them global.
- Stats no longer sync across devices.
- Retraining the model now means running `ml/export_tfjs.py` afterwards.

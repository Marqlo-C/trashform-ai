<p align="center">
  <img src="docs/logo.png" alt="Trashform logo" width="140">
</p>

<h1 align="center">Trashform</h1>

<p align="center">
  Snap a photo of an item, and Trashform tells you what it's made of, how to dispose of it, and the carbon you save by doing it right.
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Python-3.10+-3776AB?logo=python&logoColor=white" alt="Python">
  <img src="https://img.shields.io/badge/TensorFlow-MobileNetV2-FF6F00?logo=tensorflow&logoColor=white" alt="TensorFlow">
  <img src="https://img.shields.io/badge/Flask-API-000000?logo=flask&logoColor=white" alt="Flask">
  <img src="https://img.shields.io/badge/Claude-API-D97757?logo=anthropic&logoColor=white" alt="Claude API">
</p>

## How it works

```mermaid
flowchart LR
    A[Photo upload] --> B[MobileNetV2 classifier]
    B --> C{Material}
    C --> D[Disposal category<br/>recycle / donate / hazardous]
    C --> E[Carbon impact estimate]
    C --> F[Claude API<br/>local centers + tips]
    D & E & F --> G[Results + analytics dashboard]
```

1. **Classify.** A MobileNetV2 model, fine-tuned with transfer learning, sorts the photo into one of 10 classes: battery, biological, cardboard, clothes, glass, metal, paper, plastic, shoes, or trash.
2. **Guide.** Each class maps to a disposal category with handling instructions.
3. **Localize.** The Claude API suggests recycling centers near the user (found by IP or a city they enter) and gives material-specific tips.
4. **Measure.** The app estimates CO₂ saved from the material and item size, and tracks totals, achievements, and yearly projections on an analytics dashboard.

## Getting started

**Requirements:** Python 3.10+ and an [Anthropic API key](https://console.anthropic.com/) (optional; without it, classification still works but center lookups and tips are off).

```bash
git clone https://github.com/Marqlo-C/trashform-ai.git
cd trashform-ai
./start.sh
```

`start.sh` creates a virtual environment, installs dependencies, asks for your API key, and starts the server at **http://localhost:9000**.

<details>
<summary>Manual setup</summary>

```bash
python3 -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env        # add your CLAUDE_API_KEY
python app/server.py
```
</details>

### Configuration

| Variable         | Default             | Purpose                              |
| ---------------- | ------------------- | ------------------------------------ |
| `CLAUDE_API_KEY` | none                | Enables center lookups and tips      |
| `CLAUDE_MODEL`   | `claude-sonnet-5-5` | Claude model to call                 |
| `PORT`           | `9000`              | Server port                          |
| `FLASK_DEBUG`    | `0`                 | Set to `1` for auto-reload and debug |

## API

| Method | Route                     | Description                                         |
| ------ | ------------------------- | --------------------------------------------------- |
| `POST` | `/predict`                | Classify an uploaded image (`multipart/form-data`)  |
| `GET`  | `/centers/<material>`     | Recycling centers for a material                    |
| `GET`  | `/rates/<material>`       | Current material rates                              |
| `POST` | `/schedule-pickup`        | Schedule a pickup                                   |
| `GET`  | `/analytics`              | Totals, achievements, and projections               |
| `GET`  | `/health`                 | Health check                                        |

## Project structure

```
trashform/
├── app/                     # Flask web app
│   ├── server.py            # Routes, inference, Claude calls, analytics
│   ├── templates/index.html
│   └── static/              # css/, js/, img/
├── ml/
│   ├── train.py             # Transfer-learning training script
│   └── predict.py           # Classify one image from the command line
├── models/
│   └── best_garbage_model.h5
├── docs/                    # README assets
├── requirements.txt
├── .env.example
└── start.sh
```

## Training your own model

Put your dataset in `split_garbage_dataset/{training,testing}/<class>/`, then run:

```bash
python ml/train.py
```

The best checkpoint is saved to `models/best_garbage_model.h5`. To classify a single image from the command line:

```bash
python ml/predict.py path/to/image.jpg
```

## Team

Built by [Aktan Azat](https://github.com/aktanazat) and [Marqlo-C](https://github.com/Marqlo-C).

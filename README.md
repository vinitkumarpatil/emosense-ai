# EmoSense AI — Your Emotion-Aware AI Companion

EmoSense AI is a web app that, **only after you click Start and grant camera
permission**, reads your facial expressions in real time using a genuine
pretrained expression-recognition model, mirrors them with an animated emoji,
and offers a gentle, context-aware AI companion to chat with.

> **Honest framing (read this first).** EmoSense predicts **facial
> expressions**, not feelings. A predicted label like "sad" means your face
> *looks* a certain way to a model — it is **not** a measurement of your inner
> emotional state, and it is **never** a mental-health diagnosis. Predictions
> are affected by lighting, camera angle, glasses, pose, culture, and natural
> differences between faces. Treat every reading as a model's best guess.

All computer vision runs **on your device, in the browser**. Video frames are
never uploaded, recorded, or saved. The optional AI backend only ever receives
small text fields you consent to send — never images.

---

## Highlights

- 🎥 **Explicit-consent webcam** — nothing starts until you click *Start*; one
  click stops it and releases the camera immediately.
- 🧠 **Real model, not a trick** — a pretrained CNN (`faceExpressionNet`)
  outputs a 7-class probability distribution. Landmarks are used only to align
  the face; they are *not* passed off as the classifier.
- 😄 **Animated emoji centerpiece** with smooth, reduced-motion-aware
  transitions.
- 🪄 **Temporal smoothing** (EMA) and a confidence threshold with an explicit
  *"not sure"* state to stop flickering and avoid over-claiming.
- 💬 **Emotion-aware companion** with Supportive / Funny / Motivational / Calm
  tones. Works **fully offline** via a local engine; an optional FastAPI + LLM
  backend adds richer replies. Your **self-reported mood always wins** over the
  camera guess.
- 📊 **Honest session dashboard** — real session data only, with an empty state
  and no fabricated metrics, plus a **Diagnostics** panel (exact model + version,
  live latency, low-confidence rate, label-switch count, feedback agreement).
- 🌊 **Live expression stream** — a vertical, animated column of recent
  predictions beside a large (~50% width) camera; newest is most prominent.
- 🧑‍🏫 **First-run onboarding** — a 6-step tutorial (skippable, replayable from
  Settings) that never asks for the camera until you start it.
- 👍 **Consent-based feedback** — mark predictions correct / incorrect / unclear;
  only anonymous aggregate counts are stored, never frames.
- 😀 **Extensible emoji library** — a searchable, categorized Unicode picker in
  the companion, kept clearly separate from the 7 model classes.
- 🔒 **Privacy by default** — nothing is persisted unless you explicitly opt in.
- ♿ **Accessible** — keyboard-focusable controls, `prefers-reduced-motion`
  support, accessible contrast, responsive desktop + mobile layouts.

---

## How emotion recognition works

```
 Webcam frame (stays on device)
        │
        ▼
 TinyFaceDetector ──► detects face box(es)
        │
        ▼
 FaceLandmark68Net ─► 68 landmarks (aligns the face)
        │
        ▼
 FaceExpressionNet ─► 7-class probability vector  ← the actual classifier
        │                {neutral, happy, sad, angry,
        │                 fearful, disgusted, surprised}
        ▼
 EMA smoothing → confidence + top1/top2 margin gate → hysteresis
        │           (a frame only "counts" when the model is confident AND
        │            clearly prefers one label; the committed label changes
        │            only after a challenger leads for N frames)
        ▼
 stable label | "low confidence"
        │
        ▼
 Live emoji stream • confidence bars • session timeline • companion
```

### Why predictions are more stable now

The expression model is a genuine but imperfect FER-style CNN. Earlier it could
flip between near-tied labels (e.g. an open mouth reading as happy *or*
surprised) frame to frame. The fix is **not** a hardcoded rule or an emoji
remap — it is a dedicated stabilization layer in
[`stabilizer.ts`](frontend/src/lib/stabilizer.ts):

1. **EMA smoothing** removes per-frame jitter.
2. **Confidence + margin gate** — a frame is only committed when the top label
   is above the confidence threshold *and* beats the runner-up by a margin.
   Ambiguous frames show as **low confidence** instead of being forced into a
   label. (So teeth showing without a clear win over "surprised"/"neutral" does
   not force "happy".)
3. **Hysteresis** — the committed label switches only after a challenger leads
   confidently for several consecutive frames, so the emoji stays steady.

All three are tunable in **Settings** (confidence threshold, decisiveness/margin,
stability/hysteresis) and the exact model + live latency/stability metrics are
shown on **Session Insights → Diagnostics**.

### Model choice & license

| Item | Detail |
| --- | --- |
| Library | [`@vladmandic/face-api`](https://github.com/vladmandic/face-api) — the maintained fork of `face-api.js`, built on TensorFlow.js |
| License | **MIT** (library and the bundled model weights) |
| Models used | `tiny_face_detector`, `face_landmark_68`, `face_expression` |
| Expression labels | neutral, happy, sad, angry, fearful, disgusted, surprised |
| Runtime | 100% in-browser via TensorFlow.js (WebGL, falling back to WASM/CPU) |
| Training data | The expression model derives from FER-style datasets; see the upstream model card for details and known biases. |

The weights ship **inside the npm package**. `npm install` + a small
`copy-models` script copy them into `frontend/public/models/`, so they are
served locally — no third-party CDN and no manual download.

---

## Project structure

```
FACE TO EMOJI/
├── frontend/                     # React + TypeScript + Vite app (the full product)
│   ├── public/
│   │   ├── models/               # face-api weights (generated by copy-models; git-ignored)
│   │   └── favicon.svg
│   ├── scripts/
│   │   └── copy-models.mjs        # copies bundled weights -> public/models
│   ├── src/
│   │   ├── lib/                   # pure, framework-free logic (easy to test)
│   │   │   ├── faceModel.ts        # load models + run detection/expression
│   │   │   ├── smoothing.ts        # EMA smoother + argmax + top1/top2 margin
│   │   │   ├── stabilizer.ts       # margin gate + hysteresis + diagnostics
│   │   │   ├── modelInfo.ts        # static model identity (no heavy import)
│   │   │   ├── emotionMapping.ts   # 7 model classes -> emoji / caption / color
│   │   │   ├── emojiRegistry.ts    # large general Unicode emoji library + search
│   │   │   ├── companion.ts        # offline local reply engine
│   │   │   ├── sessionStats.ts     # dashboard stats (honest, excludes uncertain)
│   │   │   └── api.ts              # optional backend client
│   │   ├── hooks/                 # useCamera, useFaceModels, useFaceEmotion, useCompanion
│   │   ├── context/               # AppStateContext (settings, session, chat, feedback, onboarding)
│   │   ├── components/            # camera/ emoji/ dashboard/ onboarding/ layout/ ui/
│   │   ├── pages/                 # Home, Live, Companion, Insights, Settings
│   │   └── test/                  # Vitest unit tests
│   ├── package.json               # pinned dependencies
│   └── vite.config.ts             # dev server + /api proxy + Vitest config
│
├── backend/                      # OPTIONAL FastAPI service (AI companion only)
│   ├── app/
│   │   ├── main.py                # /api/health, /api/chat
│   │   ├── config.py              # env-based settings (keys live here, server-side)
│   │   ├── schemas.py             # pydantic request/response models
│   │   ├── companion.py           # local (no-LLM) reply logic
│   │   ├── prompt.py              # LLM system prompt + user content (safety baked in)
│   │   └── providers/             # base factory + openai + anthropic + local fallback
│   ├── tests/test_companion.py
│   ├── requirements.txt           # pinned
│   └── .env.example               # no secrets
└── README.md
```

---

## Prerequisites

- **Node.js ≥ 18** (built and tested on Node 24) and npm.
- A browser with webcam access over `http://localhost` or HTTPS (Chrome, Edge,
  or Firefox). `getUserMedia` requires a secure context.
- *(Optional, backend only)* **Python ≥ 3.10**. Verified on Python 3.14 — note
  that this requires `pydantic ≥ 2.14`, the first release with Python-3.14
  wheels (already pinned in `requirements.txt`).

---

## Quick start (frontend — this is the whole app)

```bash
cd frontend
npm install          # also copies model weights into public/models
npm run dev          # open the printed URL (http://localhost:5173)
```

Then open the app, go to **Live Emotion**, click **Start camera**, and allow
access when the browser asks. The core experience — camera, real model
predictions, animated emoji, local companion, and the session dashboard — needs
**no backend and no API key**.

Production build:

```bash
cd frontend
npm run build        # type-checks, copies models, bundles to dist/
npm run preview      # serve the production build locally
```

---

## Optional AI backend (richer companion replies)

The app works without this. Enable it only if you want LLM-generated replies.

```bash
cd backend
python -m venv .venv
# Windows:
.venv\Scripts\activate
# macOS/Linux:
# source .venv/bin/activate

pip install -r requirements.txt
cp .env.example .env           # then edit .env (optional — see below)
uvicorn app.main:app --port 8000
```

In the app, open **Settings → AI backend** and turn on *Allow AI backend
replies*. The frontend dev server proxies `/api` to `http://127.0.0.1:8000`
(configurable via `VITE_BACKEND_ORIGIN`).

### Environment variables (backend `.env`)

| Variable | Default | Purpose |
| --- | --- | --- |
| `EMOSENSE_PROVIDER` | `local` | `local`, `openai`, or `anthropic` |
| `OPENAI_API_KEY` | — | Key for OpenAI-compatible APIs (OpenAI, Groq, Together, Azure, local LLMs) |
| `OPENAI_BASE_URL` | `https://api.openai.com/v1` | Override for compatible endpoints |
| `OPENAI_MODEL` | `gpt-4o-mini` | Model id |
| `ANTHROPIC_API_KEY` | — | Key for Anthropic |
| `ANTHROPIC_MODEL` | `claude-haiku-5-5` | Model id |
| `EMOSENSE_ALLOWED_ORIGINS` | `http://localhost:5173,http://127.0.0.1:5173` | CORS allow-list |

**Secrets never reach the browser.** They are read only by the backend. If no
key is set (or the provider call fails), the backend transparently returns the
same local rule-based reply the frontend would have produced, labeled
`source: "local"`.

---

## Privacy & data

- **Video** is processed only in your browser and is never uploaded or recorded.
- **Nothing is persisted** unless you enable *Settings → Save this session to my
  browser*, which uses `localStorage` on your device only. *Clear all data*
  removes it.
- The optional backend receives only: the predicted label, a confidence number,
  your chosen tone, and any text you type or mood you self-report — and only
  after you opt in. The companion does **not** stream every frame or prediction
  to any server.

---

## Model limitations & ethics

- Facial expressions ≠ emotions. The UI says this throughout, on purpose.
- The expression model is weakest on `fearful` and `disgusted`, and can misread
  concentration as "angry" or a resting face as "sad".
- Accuracy varies with lighting, pose, occlusion (glasses/masks), skin tone
  representation in training data, and cultural differences in expression.
- EmoSense is **not** a medical or psychological tool and makes no diagnosis.
- You can always correct a prediction (Live page) and self-report your mood
  (Companion), both of which the app treats as more trustworthy than the camera.

---

## Testing

**Frontend (Vitest):**

```bash
cd frontend
npm test
```

Covers emotion-label mapping, confidence thresholds, EMA smoothing + top1/top2
margin, the stabilizer (margin-based uncertainty, hysteresis, diagnostics), the
emoji registry (search), the local companion engine (self-report override,
uncertain handling, activity selection), and session-stats aggregation. 34 tests.

**Backend (pytest):**

```bash
cd backend
pip install -r requirements-dev.txt
pytest -q
```

Covers local reply logic and the `/api/health` and `/api/chat` endpoints
(including validation and local fallback).

See [TEST_REPORT.md](TEST_REPORT.md) for a full report of what was verified vs.
what needs external credentials/hardware.

---

## Troubleshooting

| Symptom | Fix |
| --- | --- |
| "Camera permission was blocked" | Allow camera for the site in the browser's address-bar permissions, then click *Try again*. On macOS also check System Settings → Privacy → Camera. |
| "No camera was found" | Connect a webcam; close other apps (Zoom/Teams) that may hold it. |
| "Models failed to load" | Run `npm run copy-models` in `frontend/`, confirm files exist in `frontend/public/models/`, then reload. |
| Camera needs HTTPS | Use `http://localhost` (treated as secure) or serve over HTTPS. |
| High CPU / fan spins up | Lower *Settings → Analysis rate* (e.g. to 3–4 fps). |
| Companion says "Local engine" even with backend on | The backend has no API key configured, or isn't reachable. Set a key in `backend/.env` and restart `uvicorn`. |

---

## Scripts reference

| Location | Command | Does |
| --- | --- | --- |
| frontend | `npm run dev` | Copy models + start Vite dev server |
| frontend | `npm run build` | Type-check + copy models + production build |
| frontend | `npm test` | Run Vitest unit tests |
| frontend | `npm run copy-models` | Copy face-api weights into `public/models` |
| backend | `uvicorn app.main:app --port 8000` | Start the API |
| backend | `pytest -q` | Run backend tests |

---

## License / attribution

This project is for learning. It depends on `@vladmandic/face-api` and its model
weights (MIT). Review the upstream model card before any real-world use.

# EmoSense AI — Test Report

Date: 2026-10-10
Environment: Windows 11, Node v24.14.0, Python 3.14.1, Chromium preview (no
physical webcam attached).

This report honestly separates **what was executed and verified** from **what
could not be fully exercised here** because it needs real hardware (a webcam +
a human face) or external API credentials.

---

## 1. Automated tests — executed & passing

### Frontend unit tests (Vitest) — ✅ 34/34 passed
Command: `cd frontend && npm test`

| Suite | What it verifies |
| --- | --- |
| `smoothing.test.ts` (8) | argmax; first-frame passthrough; EMA math; low-confidence → `uncertain`; multiple faces → `uncertain`; no-face handling; alpha clamping |
| `stabilizer.test.ts` (6) | immediate first commit; **hysteresis** holds label until a challenger leads N frames; **margin gate** flags near-ties as uncertain; multi-face/no-face uncertain; diagnostics (frames, low-confidence, switches, latency) |
| `emojiRegistry.test.ts` (6) | broad categorized library (>120 emojis); unique category ids; single + multi-token search; empty-query returns all; gibberish returns none |
| `emotionMapping.test.ts` (3) | every label has a valid visual; confident vs. uncertain visual selection |
| `companion.test.ts` (7) | determinism; **self-report overrides camera**; uncertain → no guess; funny → joke activity; sad → breathing; user-text acknowledgment; `source: local` |
| `sessionStats.test.ts` (4) | empty-safe stats; **uncertain excluded** from distribution/average; dominant label; start/end timestamps |

### Backend tests (pytest) — ✅ 7/7 passed
Command: `cd backend && pytest -q`

Covers local reply logic (self-report override, uncertain handling, joke/activity
selection, user-text acknowledgment) and the HTTP API: `/api/health` reports no
LLM by default, `/api/chat` falls back to local with the correct activity, and an
invalid emotion label is rejected with `422`.

---

## 2. Build & type safety — executed & passing

| Check | Command | Result |
| --- | --- | --- |
| TypeScript typecheck | `npx tsc --noEmit` | ✅ no errors |
| Production build | `npm run build` | ✅ built; routes code-split (Live chunk isolates face-api/TF.js, Insights isolates Recharts) |
| Model copy step | `npm run copy-models` | ✅ copied 6 weight files into `public/models` |
| Backend install (Py 3.14) | `pip install -r requirements-dev.txt` | ✅ after pinning `pydantic==2.14.0` (first version with cp314 wheels) |

---

## 3. Runtime behavior — executed & verified in-browser

Dev server started on `:5173`; backend on `:8000`.

| Flow | Result |
| --- | --- |
| App loads, all 5 pages render | ✅ no console errors |
| **Models load in the browser** | ✅ `tiny_face_detector`, `face_landmark_68`, `face_expression` manifests + `.bin` files fetched `200 OK` |
| Live page idle state | ✅ "Camera is off" + emoji idle + confidence bars at 0% + correction control |
| **Denied camera permission** | ✅ graceful "Camera unavailable" message + *Try again* (permission was auto-denied by the headless browser) |
| Companion local reply | ✅ with no camera reading it correctly refuses to guess: *"I can't read your expression clearly right now, so I won't guess…"*, tagged `LOCAL COMPANION` |
| Insights empty state | ✅ honest "No session data yet", no fabricated metrics |
| Settings backend probe | ✅ with backend up but no key: "Backend is running but has no API key configured" |
| Backend `/api/health` | ✅ `{"ok":true,"llmConfigured":false,"provider":null}` |
| Backend `/api/chat` (sad/supportive) | ✅ correct message + breathing activity, `source:"local"` |
| Backend self-report override (camera=happy, self=angry) | ✅ "Thanks for telling me…" + grounding activity |
| Vite `/api` proxy → backend | ✅ `curl localhost:5173/api/health` reaches the backend |

---

## 3b. Upgrade iteration — verified in-browser

| Flow | Result |
| --- | --- |
| First-run onboarding appears (fresh localStorage) | ✅ 6-step dialog shows on first visit |
| Onboarding Next → … → "Get started" | ✅ advances and closes; sets `emosense.onboarded.v1 = "1"` |
| Onboarding does not reappear after completion | ✅ flag persists; not shown on reload |
| Settings → "Replay tutorial" | ✅ reopens the dialog on demand |
| Onboarding "Skip tutorial" | ✅ closes immediately |
| Live layout | ✅ ~50/50 split: camera left, "Live expression stream" right; single Start button (no duplicate) |
| Confidence breakdown | ✅ collapsible, hidden by default (reduced clutter) |
| Companion emoji picker | ✅ opens, categorized, 61 emojis in "Faces"; search + insert into input work |
| Insights → Diagnostics | ✅ shows exact model (`@vladmandic/face-api v1.7.15`, FaceExpressionNet, TinyFaceDetector 320), 7 supported classes, live-metric placeholders, feedback counts, honest accuracy note |
| Settings → new controls | ✅ Decisiveness (margin) + Stability (hysteresis) sliders present |
| Console | ✅ no errors across Home/Live/Companion/Insights/Settings |

## 4. Not fully exercised here — needs real hardware or credentials

These are **implemented and wired**, but could not be end-to-end verified in a
headless, camera-less, key-less environment. Run them on a real machine to
confirm:

| Area | Why not verified here | How to verify |
| --- | --- | --- |
| **Genuine live expression predictions on a real face** (the 9-case matrix: neutral, smile, open-mouth-no-smile, sad, angry, surprised, side-face, poor-light/no-face, ambiguous) | No physical webcam; the browser denied `getUserMedia`. The model loads and the full detect → landmark → expression → stabilize → emoji pipeline is in place and unit-tested, but no real face frames were classified. **In particular, "teeth without a smile → happy" cannot be exercised here** — but note the margin gate makes it structurally impossible to *force* happy on a near-tie, and no hardcoded teeth/mouth rule exists anywhere in the code. | Run `npm run dev` on a laptop with a webcam, press *Start camera*, and work through the 9 cases. |
| Face overlay (box + 68 landmarks) | Requires a live video stream to draw onto the canvas. | Same as above, with *Show face overlay* on. |
| Multiple-faces / poor-lighting / no-face transitions | Logic exists (`faceCount !== 1` → uncertain; `pushNoFace`) and is unit-tested, but not driven by real camera input. | Point the camera at 0 / 2+ faces, or dim the lights. |
| Session dashboard with real data (timeline + distribution charts) | Depends on live predictions accumulating. Chart components render from real `samples`; empty state verified. | Run a live session for ~30s, then open *Session Insights*. |
| LLM providers (OpenAI / Anthropic) | No API keys provided. Only the local fallback, health, and request validation were executed. Provider code uses `httpx` and is reviewed but not called against a live API. | Set a key in `backend/.env`, restart `uvicorn`, enable the backend in Settings. |
| Cross-browser / real mobile devices | Verified in the Chromium-based preview only. | Open on Chrome/Edge/Firefox and a phone. |

---

## 5. Known notes

- `npm install` reports npm audit advisories that originate from
  `@vladmandic/face-api`'s TensorFlow.js dependency chain; they do not affect the
  on-device, offline inference path. Review before any production deployment.
- The frontend bundle's Live chunk is large (~1.3 MB) because it contains
  TensorFlow.js; it is lazy-loaded only when you open the Live page.
- On Python 3.14, FastAPI/Starlette emit `asyncio.iscoroutinefunction`
  deprecation warnings; tests still pass.

**Summary:** All automated tests (41 total: 34 frontend + 7 backend), type
checks, builds, and non-camera runtime flows (including first-run onboarding,
the redesigned Live layout, the emoji picker, and the diagnostics panel) pass.
The only parts not verified end-to-end here are those that inherently require a
physical webcam with a face or paid LLM credentials — both are implemented,
wired, and documented above.

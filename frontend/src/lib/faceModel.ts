import * as faceapi from '@vladmandic/face-api';
import { type ExpressionScores } from '../types/emotion';

// Thin wrapper around @vladmandic/face-api (MIT), the maintained fork of
// face-api.js. It runs three genuine pretrained models on-device via
// TensorFlow.js:
//   1. TinyFaceDetector  — fast face detection
//   2. FaceLandmark68Net — 68 landmarks (used to align faces for #3)
//   3. FaceExpressionNet — a real CNN that outputs a 7-class expression
//      probability distribution. This — not the landmarks — is the classifier.
//
// All weights are served locally from /models (see scripts/copy-models.mjs).

export type FaceModelStatus = 'idle' | 'loading' | 'ready' | 'error';

export type FaceResult = faceapi.WithFaceExpressions<
  faceapi.WithFaceLandmarks<{ detection: faceapi.FaceDetection }, faceapi.FaceLandmarks68>
>;

export interface FrameAnalysis {
  faceCount: number;
  /** Expression distribution for the primary (largest) face, or null. */
  scores: ExpressionScores | null;
  /** Raw results retained so the overlay can draw boxes + landmarks. */
  results: FaceResult[];
  /** Wall-clock time this inference took, in milliseconds. */
  latencyMs: number;
}

let status: FaceModelStatus = 'idle';
let error: string | null = null;
let loadPromise: Promise<void> | null = null;

// A larger detector input improves face localization (especially off-angle /
// low light), which in turn gives the expression net a better-aligned crop.
const detectorOptions = new faceapi.TinyFaceDetectorOptions({
  inputSize: 320,
  scoreThreshold: 0.4,
});

export function getModelStatus(): { status: FaceModelStatus; error: string | null } {
  return { status, error };
}

/** Loads all three models once. Safe to call repeatedly (memoized). */
export async function loadFaceModels(modelUrl = '/models'): Promise<void> {
  if (status === 'ready') return;
  if (loadPromise) return loadPromise;

  status = 'loading';
  error = null;
  loadPromise = (async () => {
    try {
      // @vladmandic/face-api initializes the best available TensorFlow.js
      // backend (WebGL, then WASM/CPU) automatically on first inference, so we
      // only need to load the model weights here.
      await faceapi.nets.tinyFaceDetector.loadFromUri(modelUrl);
      await faceapi.nets.faceLandmark68Net.loadFromUri(modelUrl);
      await faceapi.nets.faceExpressionNet.loadFromUri(modelUrl);
      status = 'ready';
    } catch (e) {
      status = 'error';
      error = e instanceof Error ? e.message : String(e);
      loadPromise = null; // allow a retry
      throw e;
    }
  })();
  return loadPromise;
}

/** Converts face-api's expression object into our typed score vector. */
function toScores(exp: faceapi.FaceExpressions): ExpressionScores {
  return {
    neutral: exp.neutral,
    happy: exp.happy,
    sad: exp.sad,
    angry: exp.angry,
    fearful: exp.fearful,
    disgusted: exp.disgusted,
    surprised: exp.surprised,
  };
}

/**
 * Detects faces in one frame and returns the expression distribution for the
 * largest (primary) face. The full face count is reported so the caller can
 * flag "multiple faces" as ambiguous.
 */
export async function analyzeFrame(
  input: HTMLVideoElement | HTMLCanvasElement
): Promise<FrameAnalysis> {
  if (status !== 'ready') {
    return { faceCount: 0, scores: null, results: [], latencyMs: 0 };
  }

  const started = performance.now();
  const results = (await faceapi
    .detectAllFaces(input, detectorOptions)
    .withFaceLandmarks()
    .withFaceExpressions()) as FaceResult[];
  const latencyMs = performance.now() - started;

  if (results.length === 0) {
    return { faceCount: 0, scores: null, results: [], latencyMs };
  }

  // Choose the largest face by bounding-box area as the subject.
  let primary = results[0];
  let maxArea = 0;
  for (const r of results) {
    const { width, height } = r.detection.box;
    const area = width * height;
    if (area > maxArea) {
      maxArea = area;
      primary = r;
    }
  }

  return {
    faceCount: results.length,
    scores: toScores(primary.expressions),
    results,
    latencyMs,
  };
}

export { faceapi };

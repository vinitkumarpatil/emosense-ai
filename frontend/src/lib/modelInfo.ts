import { EMOTION_LABELS } from '../types/emotion';

// Static identity of the exact models in use. Kept in its own module (free of
// the heavy face-api/TensorFlow.js import) so the diagnostics UI can show it
// without pulling the whole model runtime into that route's bundle.
//
// `version` is the pinned @vladmandic/face-api package version (see
// frontend/package.json). The expression classifier is FaceExpressionNet, a
// genuine CNN trained on FER-style data; see the upstream model card for its
// training set, intended use, and known biases.
export const MODEL_INFO = {
  library: '@vladmandic/face-api',
  version: '1.7.15',
  detector: 'TinyFaceDetector (inputSize 320)',
  aligner: 'FaceLandmark68Net',
  classifier: 'FaceExpressionNet',
  runtime: 'TensorFlow.js (WebGL → WASM/CPU), on-device',
  license: 'MIT',
  classes: EMOTION_LABELS,
} as const;

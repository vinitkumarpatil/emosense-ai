import {
  EMOTION_LABELS,
  type EmotionLabel,
  type ExpressionScores,
  type EmotionPrediction,
} from '../types/emotion';

/** A zeroed score vector. */
export function emptyScores(): ExpressionScores {
  const s = {} as ExpressionScores;
  for (const l of EMOTION_LABELS) s[l] = 0;
  return s;
}

/** argmax over an expression distribution. */
export function argmax(scores: ExpressionScores): {
  label: EmotionLabel;
  confidence: number;
} {
  let label: EmotionLabel = 'neutral';
  let confidence = -Infinity;
  for (const l of EMOTION_LABELS) {
    if (scores[l] > confidence) {
      confidence = scores[l];
      label = l;
    }
  }
  return { label, confidence: confidence === -Infinity ? 0 : confidence };
}

/** Top label, its probability, and the gap to the runner-up (the "margin"). */
export function topWithMargin(scores: ExpressionScores): {
  label: EmotionLabel;
  confidence: number;
  margin: number;
} {
  let top = -Infinity;
  let second = -Infinity;
  let label: EmotionLabel = 'neutral';
  for (const l of EMOTION_LABELS) {
    const v = scores[l];
    if (v > top) {
      second = top;
      top = v;
      label = l;
    } else if (v > second) {
      second = v;
    }
  }
  const confidence = top === -Infinity ? 0 : top;
  const margin = second === -Infinity ? confidence : confidence - second;
  return { label, confidence, margin };
}

/**
 * Temporal smoother for expression predictions.
 *
 * Raw per-frame CNN outputs are noisy and flicker between neighboring classes.
 * We apply an exponential moving average (EMA) over the full probability
 * vector, which both stabilizes the displayed emoji and gives a principled
 * confidence value. A prediction is flagged `uncertain` when the smoothed top
 * probability is below the threshold, or when the frame is ambiguous (zero or
 * multiple faces).
 */
export class EmotionSmoother {
  private smoothed: ExpressionScores | null = null;

  constructor(
    private alpha: number = 0.35,
    private threshold: number = 0.5
  ) {}

  setAlpha(alpha: number) {
    // Clamp to a sane range so a bad setting can never freeze or destabilize it.
    this.alpha = Math.min(0.95, Math.max(0.05, alpha));
  }

  setThreshold(threshold: number) {
    this.threshold = Math.min(0.95, Math.max(0.05, threshold));
  }

  reset() {
    this.smoothed = null;
  }

  /** Current smoothed distribution (or null before any face frame). */
  current(): ExpressionScores | null {
    return this.smoothed ? { ...this.smoothed } : null;
  }

  /** Feed one frame that contained `faceCount` face(s) with raw `scores`. */
  push(
    raw: ExpressionScores,
    faceCount: number,
    timestamp: number = Date.now()
  ): EmotionPrediction {
    if (this.smoothed === null) {
      this.smoothed = { ...raw };
    } else {
      const a = this.alpha;
      for (const l of EMOTION_LABELS) {
        this.smoothed[l] = a * raw[l] + (1 - a) * this.smoothed[l];
      }
    }
    const { label, confidence } = argmax(this.smoothed);
    const { margin } = topWithMargin(this.smoothed);
    const uncertain = confidence < this.threshold || faceCount !== 1;
    return {
      label,
      confidence,
      scores: { ...this.smoothed },
      uncertain,
      faceCount,
      margin,
      timestamp,
    };
  }

  /**
   * Feed a frame with no detectable face. We keep the EMA state (so recovery is
   * fast when the face returns) but always report an uncertain prediction.
   */
  pushNoFace(timestamp: number = Date.now()): EmotionPrediction {
    const scores = this.smoothed ? { ...this.smoothed } : emptyScores();
    const { label } = this.smoothed ? argmax(this.smoothed) : { label: 'neutral' as const };
    return {
      label,
      confidence: 0,
      scores,
      uncertain: true,
      faceCount: 0,
      margin: 0,
      timestamp,
    };
  }
}

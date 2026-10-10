import {
  EMOTION_LABELS,
  type EmotionLabel,
  type SessionSample,
} from '../types/emotion';

export interface SessionStats {
  total: number;
  confidentCount: number;
  uncertainCount: number;
  /** Average confidence across CONFIDENT samples only (0..1). */
  averageConfidence: number;
  /** Count per expression label (confident samples only). */
  byLabel: Record<EmotionLabel, number>;
  /** Fraction per label (0..1), relative to confident samples. */
  distribution: Record<EmotionLabel, number>;
  /** Most frequent confident label, or null if none yet. */
  dominant: EmotionLabel | null;
  startedAt: number | null;
  endedAt: number | null;
}

function zeroByLabel(): Record<EmotionLabel, number> {
  const r = {} as Record<EmotionLabel, number>;
  for (const l of EMOTION_LABELS) r[l] = 0;
  return r;
}

/**
 * Derives honest, non-fabricated statistics from recorded session samples.
 * Uncertain samples are counted but excluded from the label distribution and
 * from the average confidence, since they are not reliable predictions.
 */
export function computeSessionStats(samples: SessionSample[]): SessionStats {
  const byLabel = zeroByLabel();
  const distribution = zeroByLabel();

  let confidentCount = 0;
  let uncertainCount = 0;
  let confidenceSum = 0;

  for (const s of samples) {
    if (s.uncertain) {
      uncertainCount += 1;
      continue;
    }
    confidentCount += 1;
    confidenceSum += s.confidence;
    byLabel[s.label] += 1;
  }

  let dominant: EmotionLabel | null = null;
  let max = 0;
  for (const l of EMOTION_LABELS) {
    if (confidentCount > 0) distribution[l] = byLabel[l] / confidentCount;
    if (byLabel[l] > max) {
      max = byLabel[l];
      dominant = l;
    }
  }

  return {
    total: samples.length,
    confidentCount,
    uncertainCount,
    averageConfidence: confidentCount > 0 ? confidenceSum / confidentCount : 0,
    byLabel,
    distribution,
    dominant,
    startedAt: samples.length ? samples[0].at : null,
    endedAt: samples.length ? samples[samples.length - 1].at : null,
  };
}

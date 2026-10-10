import { EmotionSmoother, topWithMargin } from './smoothing';
import type { EmotionLabel, EmotionPrediction, ExpressionScores } from '../types/emotion';

export interface StabilizerDiagnostics {
  framesAnalyzed: number;
  lowConfidenceFrames: number;
  /** How many times the committed label actually changed. */
  switches: number;
  avgLatencyMs: number;
  lastLatencyMs: number;
  /** lowConfidenceFrames / framesAnalyzed, 0..1. */
  lowConfidenceRate: number;
}

export interface StabilizerParams {
  threshold: number;
  minMargin: number;
  stabilityFrames: number;
  alpha: number;
}

/**
 * Turns noisy per-frame expression scores into a stable, honest prediction.
 *
 * Three layers sit on top of the raw CNN output:
 *   1. EMA smoothing (via EmotionSmoother) — removes high-frequency jitter.
 *   2. Confidence + top-1/top-2 MARGIN gate — a frame only "counts" when the
 *      model is both confident AND clearly prefers one label over the next.
 *      This is what stops an ambiguous open-mouth frame from being forced into
 *      "happy": if happy and surprised are close, the frame is `uncertain`.
 *   3. HYSTERESIS — the committed label only changes after a challenger has led
 *      confidently for `stabilityFrames` consecutive frames, so the emoji stays
 *      put instead of oscillating between two near-tied labels.
 */
export class PredictionStabilizer {
  private smoother: EmotionSmoother;
  private committed: EmotionLabel | null = null;
  private challenger: EmotionLabel | null = null;
  private challengerStreak = 0;

  private frames = 0;
  private lowConf = 0;
  private switches = 0;
  private latencySum = 0;
  private latencyCount = 0;
  private lastLatency = 0;

  constructor(private params: StabilizerParams) {
    this.smoother = new EmotionSmoother(params.alpha, params.threshold);
  }

  setParams(params: StabilizerParams) {
    this.params = params;
    this.smoother.setAlpha(params.alpha);
    this.smoother.setThreshold(params.threshold);
  }

  reset() {
    this.smoother.reset();
    this.committed = null;
    this.challenger = null;
    this.challengerStreak = 0;
    // Diagnostics intentionally persist across brief no-face gaps; the hook
    // calls resetDiagnostics() when a whole session restarts.
  }

  resetDiagnostics() {
    this.frames = 0;
    this.lowConf = 0;
    this.switches = 0;
    this.latencySum = 0;
    this.latencyCount = 0;
    this.lastLatency = 0;
  }

  private recordLatency(ms: number) {
    if (ms > 0) {
      this.latencySum += ms;
      this.latencyCount += 1;
      this.lastLatency = ms;
    }
  }

  getDiagnostics(): StabilizerDiagnostics {
    return {
      framesAnalyzed: this.frames,
      lowConfidenceFrames: this.lowConf,
      switches: this.switches,
      avgLatencyMs: this.latencyCount ? this.latencySum / this.latencyCount : 0,
      lastLatencyMs: this.lastLatency,
      lowConfidenceRate: this.frames ? this.lowConf / this.frames : 0,
    };
  }

  pushNoFace(now: number = Date.now()): EmotionPrediction {
    this.frames += 1;
    this.lowConf += 1;
    const base = this.smoother.pushNoFace(now);
    // Keep showing the last committed label, but always flagged uncertain.
    return { ...base, label: this.committed ?? base.label, uncertain: true };
  }

  push(
    raw: ExpressionScores,
    faceCount: number,
    latencyMs: number,
    now: number = Date.now()
  ): EmotionPrediction {
    this.frames += 1;
    this.recordLatency(latencyMs);

    const smoothed = this.smoother.push(raw, faceCount, now);
    const { label: topLabel, confidence, margin } = topWithMargin(smoothed.scores);

    const confidentFrame =
      faceCount === 1 && confidence >= this.params.threshold && margin >= this.params.minMargin;
    if (!confidentFrame) this.lowConf += 1;

    // Hysteresis state machine.
    if (this.committed === null) {
      if (confidentFrame) {
        this.committed = topLabel;
        this.switches += 1;
      }
    } else if (topLabel === this.committed) {
      this.challenger = null;
      this.challengerStreak = 0;
    } else if (confidentFrame) {
      if (this.challenger === topLabel) {
        this.challengerStreak += 1;
      } else {
        this.challenger = topLabel;
        this.challengerStreak = 1;
      }
      if (this.challengerStreak >= this.params.stabilityFrames) {
        this.committed = topLabel;
        this.switches += 1;
        this.challenger = null;
        this.challengerStreak = 0;
      }
    } else {
      // An unclear frame slowly erodes a challenger rather than resetting hard.
      this.challengerStreak = Math.max(0, this.challengerStreak - 1);
    }

    return {
      label: this.committed ?? topLabel,
      confidence,
      scores: smoothed.scores,
      uncertain: !confidentFrame,
      faceCount,
      margin,
      timestamp: now,
    };
  }
}

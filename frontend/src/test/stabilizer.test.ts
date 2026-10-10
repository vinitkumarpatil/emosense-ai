import { describe, expect, it } from 'vitest';
import { PredictionStabilizer } from '../lib/stabilizer';
import { EMOTION_LABELS, type ExpressionScores } from '../types/emotion';

function mk(partial: Partial<ExpressionScores>): ExpressionScores {
  const s = {} as ExpressionScores;
  for (const l of EMOTION_LABELS) s[l] = 0;
  return { ...s, ...partial };
}

// alpha = 1 makes the internal EMA a pass-through, so these tests are purely
// about the margin + hysteresis logic.
const params = { threshold: 0.5, minMargin: 0.1, stabilityFrames: 3, alpha: 1 };

describe('PredictionStabilizer', () => {
  it('commits the first clearly-confident label immediately', () => {
    const s = new PredictionStabilizer(params);
    const p = s.push(mk({ happy: 0.9, neutral: 0.1 }), 1, 5);
    expect(p.label).toBe('happy');
    expect(p.uncertain).toBe(false);
  });

  it('holds the committed label until a challenger leads for stabilityFrames', () => {
    const s = new PredictionStabilizer(params);
    s.push(mk({ happy: 0.9 }), 1, 5); // commit happy
    const f2 = s.push(mk({ sad: 0.9 }), 1, 5);
    const f3 = s.push(mk({ sad: 0.9 }), 1, 5);
    expect(f2.label).toBe('happy'); // challenger streak 1
    expect(f3.label).toBe('happy'); // challenger streak 2
    const f4 = s.push(mk({ sad: 0.9 }), 1, 5); // streak 3 -> switch
    expect(f4.label).toBe('sad');
  });

  it('marks a frame uncertain when the top-1/top-2 margin is too small', () => {
    const s = new PredictionStabilizer({ ...params, threshold: 0.4 });
    const p = s.push(mk({ happy: 0.5, surprised: 0.45 }), 1, 5);
    // confident enough on its own (0.5 >= 0.4) but margin 0.05 < 0.1
    expect(p.uncertain).toBe(true);
    expect(p.margin).toBeCloseTo(0.05, 2);
  });

  it('treats multiple faces as uncertain', () => {
    const s = new PredictionStabilizer(params);
    const p = s.push(mk({ happy: 0.95 }), 2, 5);
    expect(p.uncertain).toBe(true);
    expect(p.faceCount).toBe(2);
  });

  it('reports no-face frames as uncertain', () => {
    const s = new PredictionStabilizer(params);
    s.push(mk({ happy: 0.9 }), 1, 5);
    const p = s.pushNoFace();
    expect(p.uncertain).toBe(true);
    expect(p.faceCount).toBe(0);
  });

  it('tracks diagnostics: frames, low-confidence, switches and latency', () => {
    const s = new PredictionStabilizer(params);
    s.push(mk({ happy: 0.9 }), 1, 10); // confident, commit (switch 1)
    s.push(mk({ happy: 0.2, sad: 0.2, neutral: 0.2 }), 1, 20); // low conf
    const d = s.getDiagnostics();
    expect(d.framesAnalyzed).toBe(2);
    expect(d.lowConfidenceFrames).toBe(1);
    expect(d.switches).toBe(1);
    expect(d.avgLatencyMs).toBeCloseTo(15);
    expect(d.lowConfidenceRate).toBeCloseTo(0.5);
  });
});

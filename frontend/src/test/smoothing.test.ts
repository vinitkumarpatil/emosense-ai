import { describe, expect, it } from 'vitest';
import { EmotionSmoother, argmax, emptyScores } from '../lib/smoothing';
import type { ExpressionScores } from '../types/emotion';

function scores(partial: Partial<ExpressionScores>): ExpressionScores {
  return { ...emptyScores(), ...partial };
}

describe('argmax', () => {
  it('returns the label with the highest probability', () => {
    const r = argmax(scores({ happy: 0.7, neutral: 0.2, sad: 0.1 }));
    expect(r.label).toBe('happy');
    expect(r.confidence).toBeCloseTo(0.7);
  });

  it('handles an all-zero vector without crashing', () => {
    const r = argmax(emptyScores());
    expect(r.confidence).toBe(0);
  });
});

describe('EmotionSmoother', () => {
  it('passes the first frame through unchanged', () => {
    const s = new EmotionSmoother(0.5, 0.5);
    const p = s.push(scores({ happy: 0.8, neutral: 0.2 }), 1);
    expect(p.label).toBe('happy');
    expect(p.confidence).toBeCloseTo(0.8);
    expect(p.uncertain).toBe(false);
  });

  it('smooths toward new values with the configured alpha', () => {
    const s = new EmotionSmoother(0.5, 0.5);
    s.push(scores({ happy: 1 }), 1); // smoothed.happy = 1
    const p = s.push(scores({ happy: 0 }), 1); // 0.5*0 + 0.5*1 = 0.5
    expect(p.scores.happy).toBeCloseTo(0.5);
  });

  it('flags low confidence as uncertain', () => {
    const s = new EmotionSmoother(1, 0.6);
    const p = s.push(scores({ happy: 0.4, neutral: 0.35, sad: 0.25 }), 1);
    expect(p.confidence).toBeLessThan(0.6);
    expect(p.uncertain).toBe(true);
  });

  it('flags multiple faces as uncertain even when confident', () => {
    const s = new EmotionSmoother(1, 0.5);
    const p = s.push(scores({ happy: 0.95 }), 2);
    expect(p.uncertain).toBe(true);
    expect(p.faceCount).toBe(2);
  });

  it('reports no-face frames as uncertain with zero confidence', () => {
    const s = new EmotionSmoother(0.5, 0.5);
    s.push(scores({ happy: 0.9 }), 1);
    const p = s.pushNoFace();
    expect(p.faceCount).toBe(0);
    expect(p.uncertain).toBe(true);
    expect(p.confidence).toBe(0);
  });

  it('clamps alpha to a safe range', () => {
    const s = new EmotionSmoother(0.5, 0.5);
    s.setAlpha(5); // out of range -> clamped to 0.95
    s.push(scores({ happy: 1 }), 1);
    const p = s.push(scores({ happy: 0 }), 1);
    // With alpha 0.95: 0.95*0 + 0.05*1 = 0.05
    expect(p.scores.happy).toBeCloseTo(0.05);
  });
});

import { describe, expect, it } from 'vitest';
import { computeSessionStats } from '../lib/sessionStats';
import type { SessionSample } from '../types/emotion';

const s = (label: SessionSample['label'], confidence: number, uncertain = false, at = 0): SessionSample => ({
  label,
  confidence,
  uncertain,
  at,
});

describe('computeSessionStats', () => {
  it('returns a safe empty result for no samples', () => {
    const stats = computeSessionStats([]);
    expect(stats.total).toBe(0);
    expect(stats.averageConfidence).toBe(0);
    expect(stats.dominant).toBeNull();
    expect(stats.startedAt).toBeNull();
  });

  it('excludes uncertain samples from the distribution and average', () => {
    const stats = computeSessionStats([
      s('happy', 0.9, false, 1),
      s('happy', 0.7, false, 2),
      s('sad', 0.8, false, 3),
      s('angry', 0.99, true, 4), // uncertain -> excluded
    ]);
    expect(stats.total).toBe(4);
    expect(stats.confidentCount).toBe(3);
    expect(stats.uncertainCount).toBe(1);
    expect(stats.byLabel.happy).toBe(2);
    expect(stats.byLabel.sad).toBe(1);
    expect(stats.byLabel.angry).toBe(0); // the uncertain one is not counted
    expect(stats.averageConfidence).toBeCloseTo((0.9 + 0.7 + 0.8) / 3);
  });

  it('identifies the dominant confident label and distribution fractions', () => {
    const stats = computeSessionStats([
      s('neutral', 0.6),
      s('neutral', 0.65),
      s('happy', 0.9),
    ]);
    expect(stats.dominant).toBe('neutral');
    expect(stats.distribution.neutral).toBeCloseTo(2 / 3);
    expect(stats.distribution.happy).toBeCloseTo(1 / 3);
  });

  it('tracks session start and end timestamps', () => {
    const stats = computeSessionStats([s('happy', 0.9, false, 100), s('sad', 0.8, false, 500)]);
    expect(stats.startedAt).toBe(100);
    expect(stats.endedAt).toBe(500);
  });
});

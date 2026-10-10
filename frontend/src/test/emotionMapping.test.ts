import { describe, expect, it } from 'vitest';
import { EMOTION_VISUALS, UNCERTAIN_VISUAL, visualFor } from '../lib/emotionMapping';
import { EMOTION_LABELS } from '../types/emotion';

describe('emotion visual mapping', () => {
  it('provides a visual for every expression label', () => {
    for (const label of EMOTION_LABELS) {
      const v = EMOTION_VISUALS[label];
      expect(v).toBeDefined();
      expect(v.emoji.length).toBeGreaterThan(0);
      expect(v.title.length).toBeGreaterThan(0);
      expect(v.color).toMatch(/^#[0-9a-f]{6}$/i);
    }
  });

  it('returns the labeled visual when confident', () => {
    expect(visualFor('happy', false)).toBe(EMOTION_VISUALS.happy);
  });

  it('returns the uncertain visual when uncertain, regardless of label', () => {
    expect(visualFor('happy', true)).toBe(UNCERTAIN_VISUAL);
    expect(visualFor('angry', true)).toBe(UNCERTAIN_VISUAL);
  });
});

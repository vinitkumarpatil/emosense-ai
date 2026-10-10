import { describe, expect, it } from 'vitest';
import { localCompanionReply } from '../lib/companion';

describe('localCompanionReply', () => {
  it('is deterministic for the same input + variant', () => {
    const base = { emotion: 'sad' as const, uncertain: false, confidence: 0.8, style: 'supportive' as const, variant: 0 };
    expect(localCompanionReply(base).text).toBe(localCompanionReply(base).text);
  });

  it('prefers self-reported mood over the camera guess', () => {
    const reply = localCompanionReply({
      emotion: 'happy',
      uncertain: false,
      confidence: 0.9,
      style: 'supportive',
      selfReportedMood: 'sad',
    });
    // Should acknowledge the self-report and respond to "sad", not "happy".
    expect(reply.text.toLowerCase()).toContain('thanks for telling me');
    expect(reply.activity?.kind).toBe('breathing'); // sad -> breathing
  });

  it('does not pretend to know when the camera guess is uncertain', () => {
    const reply = localCompanionReply({
      emotion: 'angry',
      uncertain: true,
      confidence: 0.2,
      style: 'supportive',
      variant: 0,
    });
    expect(reply.activity).toBeUndefined();
    expect(reply.text.toLowerCase()).toMatch(/cannot read|unclear|not pretend|guess/);
  });

  it('ignores camera uncertainty once the user self-reports', () => {
    const reply = localCompanionReply({
      emotion: 'neutral',
      uncertain: true,
      confidence: 0,
      style: 'calm',
      selfReportedMood: 'angry',
    });
    expect(reply.activity?.kind).toBe('grounding'); // angry -> grounding
  });

  it('attaches a joke when the style is funny', () => {
    const reply = localCompanionReply({
      emotion: 'happy',
      uncertain: false,
      confidence: 0.9,
      style: 'funny',
      variant: 1,
    });
    expect(reply.activity?.kind).toBe('joke');
    expect(reply.activity?.steps[0].length).toBeGreaterThan(0);
  });

  it('acknowledges typed user text', () => {
    const reply = localCompanionReply({
      emotion: 'neutral',
      uncertain: false,
      confidence: 0.7,
      style: 'supportive',
      userText: 'I had a long day',
    });
    expect(reply.text.toLowerCase()).toContain('i hear you');
  });

  it('always reports a local source', () => {
    const reply = localCompanionReply({
      emotion: 'surprised',
      uncertain: false,
      confidence: 0.8,
      style: 'motivational',
    });
    expect(reply.source).toBe('local');
  });
});

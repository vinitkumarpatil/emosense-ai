import { describe, expect, it } from 'vitest';
import {
  ALL_EMOJIS,
  EMOJI_CATEGORIES,
  searchEmojis,
} from '../lib/emojiRegistry';

describe('emoji registry', () => {
  it('provides a broad, categorized library', () => {
    expect(EMOJI_CATEGORIES.length).toBeGreaterThanOrEqual(6);
    expect(ALL_EMOJIS.length).toBeGreaterThan(120);
  });

  it('has unique category ids and non-empty categories', () => {
    const ids = EMOJI_CATEGORIES.map((c) => c.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const c of EMOJI_CATEGORIES) {
      expect(c.emojis.length).toBeGreaterThan(0);
    }
  });

  it('search matches on names/keywords', () => {
    const hearts = searchEmojis('heart');
    expect(hearts.length).toBeGreaterThan(0);
    expect(hearts.every((e) => e.name.includes('heart'))).toBe(true);
  });

  it('supports multi-token search', () => {
    const res = searchEmojis('red heart');
    expect(res.some((e) => e.char === '❤️')).toBe(true);
  });

  it('returns the full set for an empty query', () => {
    expect(searchEmojis('').length).toBe(ALL_EMOJIS.length);
  });

  it('returns nothing for gibberish', () => {
    expect(searchEmojis('zzzqqq').length).toBe(0);
  });
});

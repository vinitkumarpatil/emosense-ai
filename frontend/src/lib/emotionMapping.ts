import type { EmotionLabel } from '../types/emotion';

export interface EmotionVisual {
  emoji: string;
  title: string;
  /** Short, friendly, non-clinical caption. */
  caption: string;
  /** Tailwind-ready accent color (hex) for charts / glows. */
  color: string;
  /** Honest, plain explanation of what the prediction means. */
  explanation: string;
}

// Visual + copy mapping for each expression class. Captions are intentionally
// gentle and avoid claiming to know how the person actually feels.
export const EMOTION_VISUALS: Record<EmotionLabel, EmotionVisual> = {
  happy: {
    emoji: '😄',
    title: 'Happy',
    caption: 'That looks like a bright, cheerful expression.',
    color: '#f5c451',
    explanation:
      'The model matched your expression most closely to its "happy" training examples (often an upturned mouth and raised cheeks).',
  },
  sad: {
    emoji: '😢',
    title: 'Sad',
    caption: 'This reads as a down or low expression.',
    color: '#5aa0ff',
    explanation:
      'Your expression best matched the model\'s "sad" examples. Lighting and a resting face can also look this way to the model.',
  },
  angry: {
    emoji: '😠',
    title: 'Angry',
    caption: 'This looks like a tense or frustrated expression.',
    color: '#ff6b6b',
    explanation:
      'The model matched this to its "angry" examples (often lowered brows). A concentrating face can read the same way.',
  },
  surprised: {
    emoji: '😲',
    title: 'Surprised',
    caption: 'Whoa — that reads as a surprised expression!',
    color: '#49d6e0',
    explanation:
      'Raised brows and an open mouth tend to match the model\'s "surprised" class.',
  },
  fearful: {
    emoji: '😨',
    title: 'Fearful',
    caption: 'This reads as a worried or startled expression.',
    color: '#b084ff',
    explanation:
      'The model matched this to its "fearful" class. It is one of the harder expressions to predict reliably.',
  },
  disgusted: {
    emoji: '🤢',
    title: 'Disgusted',
    caption: 'That looks like a scrunched, displeased expression.',
    color: '#7bd88f',
    explanation:
      'A wrinkled nose or raised upper lip often matches the model\'s "disgusted" class.',
  },
  neutral: {
    emoji: '😐',
    title: 'Neutral',
    caption: 'A calm, resting expression.',
    color: '#9aa6c3',
    explanation:
      'The model did not find a strong match for any specific expression, so it predicts "neutral".',
  },
};

/** Display info for the low-confidence / ambiguous state. */
export const UNCERTAIN_VISUAL: EmotionVisual = {
  emoji: '🤔',
  title: 'Not sure yet',
  caption: 'Hold on — the model is not confident about this one.',
  color: '#6b7694',
  explanation:
    'The top prediction is below the confidence threshold, or lighting / pose / multiple faces are making it ambiguous.',
};

/** Returns the visual for a prediction, honoring the uncertain state. */
export function visualFor(label: EmotionLabel, uncertain: boolean): EmotionVisual {
  return uncertain ? UNCERTAIN_VISUAL : EMOTION_VISUALS[label];
}

// Core domain types for EmoSense AI.
//
// IMPORTANT framing: everything here describes *facial-expression predictions*
// produced by a computer-vision model. A predicted expression label is NOT a
// measurement of a person's true internal emotional state. The UI copy and
// these type names deliberately say "expression" / "prediction".

export const EMOTION_LABELS = [
  'neutral',
  'happy',
  'sad',
  'angry',
  'fearful',
  'disgusted',
  'surprised',
] as const;

export type EmotionLabel = (typeof EMOTION_LABELS)[number];

/** Full probability distribution over the model's expression classes. */
export type ExpressionScores = Record<EmotionLabel, number>;

/** A single (optionally smoothed) prediction for one analyzed frame. */
export interface EmotionPrediction {
  /** argmax of the (smoothed) distribution. */
  label: EmotionLabel;
  /** Probability of the top label, 0..1. */
  confidence: number;
  /** Full distribution the label/confidence were derived from. */
  scores: ExpressionScores;
  /** True when confidence is below threshold or the face is ambiguous. */
  uncertain: boolean;
  /** Number of faces the detector found this frame. */
  faceCount: number;
  /** Gap between the top and second expression probabilities (0..1). */
  margin: number;
  /** ms epoch when the frame was analyzed. */
  timestamp: number;
}

/** AI companion response personalities. */
export type CompanionStyle = 'supportive' | 'funny' | 'motivational' | 'calm';

export const COMPANION_STYLES: CompanionStyle[] = [
  'supportive',
  'funny',
  'motivational',
  'calm',
];

/** An optional structured activity attached to a companion reply. */
export interface CompanionActivity {
  kind: 'breathing' | 'grounding' | 'habit' | 'joke' | 'reflection';
  title: string;
  steps: string[];
}

export interface CompanionReply {
  text: string;
  activity?: CompanionActivity;
  /** Where the reply came from, surfaced honestly in the UI. */
  source: 'local' | 'llm';
  provider?: string;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'companion';
  text: string;
  source?: 'local' | 'llm';
  activity?: CompanionActivity;
  at: number;
}

/** One sample recorded into the in-memory session timeline. */
export interface SessionSample {
  label: EmotionLabel;
  confidence: number;
  uncertain: boolean;
  at: number;
}

export interface Settings {
  /** Minimum top-probability to treat a prediction as confident. */
  confidenceThreshold: number;
  /** Minimum gap between the top two labels to commit to the top one. */
  minMargin: number;
  /** Consecutive frames a new label must lead before we switch (hysteresis). */
  stabilityFrames: number;
  /** EMA factor for temporal smoothing, 0..1 (higher = snappier). */
  smoothingAlpha: number;
  /** Target analysis rate in frames/second (throttles inference). */
  fps: number;
  /** Draw the detector box + landmarks over the video. */
  showOverlay: boolean;
  /** Mirror the preview like a selfie camera. */
  mirror: boolean;
  companionStyle: CompanionStyle;
  /** Opt-in: allow sending minimal text to the optional AI backend. */
  allowBackendAI: boolean;
  /** Opt-in: persist session + settings to this browser's localStorage. */
  persistLocally: boolean;
}

export const DEFAULT_SETTINGS: Settings = {
  confidenceThreshold: 0.5,
  minMargin: 0.12,
  stabilityFrames: 4,
  smoothingAlpha: 0.35,
  fps: 6,
  showOverlay: true,
  mirror: true,
  companionStyle: 'supportive',
  allowBackendAI: false,
  persistLocally: false,
};

/** Aggregate, non-identifying feedback counts (no raw frames are ever stored). */
export interface FeedbackStats {
  correct: number;
  incorrect: number;
  uncertain: number;
  /** User-provided corrected labels, counted per expression. */
  corrections: Partial<Record<EmotionLabel, number>>;
}

export const EMPTY_FEEDBACK: FeedbackStats = {
  correct: 0,
  incorrect: 0,
  uncertain: 0,
  corrections: {},
};

import type {
  EmotionLabel,
  CompanionStyle,
  CompanionReply,
  CompanionActivity,
} from '../types/emotion';

// ---------------------------------------------------------------------------
// Local, fully-offline companion engine.
//
// This is the fallback that keeps the whole app useful with NO API key and NO
// backend. It is deterministic (given the same input + variant it returns the
// same reply) which also makes it testable.
//
// Design principles baked in here:
//  - Prefer the user's SELF-REPORTED mood over the camera guess.
//  - When the camera guess is uncertain, say so instead of pretending.
//  - Never diagnose, never claim to know the person's true feelings.
// ---------------------------------------------------------------------------

export interface CompanionInput {
  /** Camera-based expression guess for the primary face. */
  emotion: EmotionLabel;
  uncertain: boolean;
  confidence: number;
  style: CompanionStyle;
  /** Free-text the user typed, if any. */
  userText?: string;
  /** Mood the user explicitly stated. Overrides the camera guess. */
  selfReportedMood?: EmotionLabel;
  /** Rotates deterministic phrasing for variety across turns. */
  variant?: number;
}

function pick<T>(arr: T[], variant = 0): T {
  if (arr.length === 0) throw new Error('pick: empty array');
  return arr[((variant % arr.length) + arr.length) % arr.length];
}

const JOKES = [
  "Why did the scarecrow win an award? He was outstanding in his field. 🌾",
  "I told my computer I needed a break — now it won't stop sending me KitKats. 🍫",
  "Why don't skeletons fight each other? They don't have the guts. 💀",
  "I'm reading a book about anti-gravity. It's impossible to put down. 📖",
];

const BREATHING: CompanionActivity = {
  kind: 'breathing',
  title: 'Box breathing (about 1 minute)',
  steps: [
    'Breathe in slowly through your nose for 4 counts.',
    'Hold gently for 4 counts.',
    'Breathe out through your mouth for 4 counts.',
    'Hold for 4 counts, then repeat 3–4 times.',
  ],
};

const GROUNDING: CompanionActivity = {
  kind: 'grounding',
  title: '5-4-3-2-1 grounding',
  steps: [
    'Name 5 things you can see right now.',
    'Notice 4 things you can feel (your chair, your feet, the desk).',
    'Listen for 3 things you can hear.',
    'Find 2 things you can smell.',
    'Take 1 slow breath and notice 1 thing you can taste.',
  ],
};

const HABIT: CompanionActivity = {
  kind: 'habit',
  title: 'Keep the good momentum',
  steps: [
    'Jot down one thing that went well today.',
    'Share the good moment with someone, or save it in a note.',
    'Pick one small thing you can repeat tomorrow.',
  ],
};

const REFLECTION: CompanionActivity = {
  kind: 'reflection',
  title: 'A tiny check-in',
  steps: [
    'On a scale of 1–10, how is your energy right now?',
    'What is one thing you need in the next hour?',
    'Is there one small, doable next step?',
  ],
};

// One warm, non-clinical line per (expression × style). Suggestions are framed
// as invitations, never instructions.
const EMOTION_MESSAGE: Record<EmotionLabel, Record<CompanionStyle, string>> = {
  happy: {
    supportive: 'You look like you are having a good moment — I love to see it. Want to hold onto what made today feel good?',
    funny: 'Someone is glowing today! Save some of that sparkle, the rest of us are running low. ✨',
    motivational: 'This is great energy — ride it. What is one thing you could channel this momentum into right now?',
    calm: 'A lovely, bright moment. Take a breath and let yourself simply enjoy it for a second.',
  },
  sad: {
    supportive: 'It is okay to have heavier moments. I am here with you — want to tell me what is on your mind?',
    funny: 'Rough patch? Here is a tiny laugh on the house — no pressure to smile, but the door is open.',
    motivational: 'Low moments are real, and they pass. One small, kind step for yourself counts as a win today.',
    calm: 'Let us slow things down together. A minute of easy breathing might take a little weight off.',
  },
  angry: {
    supportive: 'Looks like something might be frustrating. Want to talk it through, or would a short pause help first?',
    funny: 'Feeling fired up? Let us vent the steam the fun way before it fogs up the room. 😤',
    motivational: 'That intensity is energy. Let us point it somewhere useful once the edge comes down a notch.',
    calm: 'Let us take the temperature down gently. A slow grounding exercise can help your shoulders drop.',
  },
  surprised: {
    supportive: 'Oh! Something caught you off guard. Good surprise or the other kind?',
    funny: 'That is quite the face! Did the plot twist get you, or did someone eat the last snack? 😲',
    motivational: 'Surprises shake things up — sometimes that is exactly where good ideas sneak in.',
    calm: 'A little jolt there. Take a steady breath and let things settle back into place.',
  },
  fearful: {
    supportive: 'You look a little on edge, and that is completely human. I am right here if you want company.',
    funny: 'Spooked? Even brave folks jump at their own shadow sometimes. Let us shake it off together.',
    motivational: 'Nerves often show up right before something that matters. You can take this one small step at a time.',
    calm: 'Let us steady the ground under you. A slow breath, and we will take the next bit gently.',
  },
  disgusted: {
    supportive: 'Something not sitting right? Totally fair. Want to set it aside for a moment?',
    funny: 'That is the universal "who microwaved fish?" face. Let us reset the vibe. 🤢',
    motivational: 'Noticing what you do not want is useful — it points you toward what you do.',
    calm: 'Let us gently shift focus. A couple of easy breaths can clear the air a little.',
  },
  neutral: {
    supportive: 'Just checking in — no assumptions here. How are things going for you right now?',
    funny: 'Cool, calm, and mysterious today. I respect the poker face. 😐 How is it really going?',
    motivational: 'A steady baseline is a great place to launch from. Anything you would like to make progress on?',
    calm: 'Nice and even right now. A good moment for a slow breath and a small check-in.',
  },
};

const UNCERTAIN_LINES: Record<CompanionStyle, string[]> = {
  supportive: [
    'I cannot read your expression clearly right now, so I will not guess. How are you actually feeling?',
    'The camera reading is a bit unclear — you know yourself best. What is your mood right now?',
  ],
  funny: [
    'My face-reading goggles are foggy 🤔 — help me out, how are you doing for real?',
    'I plead the fifth on that expression. You tell me — what is the mood?',
  ],
  motivational: [
    'The reading is unclear, and that is fine — your own words matter more. What is on your mind?',
    'I will not pretend to know from the camera. Tell me where you are at and we will take it from there.',
  ],
  calm: [
    'The signal is a little unclear, so let us just check in simply. How are you right now?',
    'No rush and no guessing — tell me in your own words how you are feeling.',
  ],
};

const STYLE_LABEL: Record<CompanionStyle, string> = {
  supportive: 'Supportive',
  funny: 'Funny',
  motivational: 'Motivational',
  calm: 'Calm',
};

export function styleLabel(style: CompanionStyle): string {
  return STYLE_LABEL[style];
}

function activityFor(
  emotion: EmotionLabel,
  style: CompanionStyle,
  variant: number
): CompanionActivity | undefined {
  if (style === 'funny') {
    return { kind: 'joke', title: 'A quick laugh', steps: [pick(JOKES, variant)] };
  }
  switch (emotion) {
    case 'sad':
    case 'fearful':
      return BREATHING;
    case 'angry':
      return GROUNDING;
    case 'happy':
      return HABIT;
    case 'neutral':
      return REFLECTION;
    default:
      return undefined;
  }
}

/**
 * The core local response composer. Pure and deterministic for a given input.
 */
export function localCompanionReply(input: CompanionInput): CompanionReply {
  const variant = input.variant ?? 0;
  const usingSelfReport = input.selfReportedMood != null;
  const effective = input.selfReportedMood ?? input.emotion;
  // Self-reported mood is trusted and overrides a low-confidence camera guess.
  const uncertain = input.uncertain && !usingSelfReport;

  let text: string;
  if (uncertain) {
    text = pick(UNCERTAIN_LINES[input.style], variant);
  } else {
    text = EMOTION_MESSAGE[effective][input.style];
    if (usingSelfReport) {
      text = `Thanks for telling me how you feel. ${text}`;
    }
  }

  if (input.userText && input.userText.trim().length > 0) {
    text = `I hear you — thanks for sharing that. ${text}`;
  }

  const activity = uncertain ? undefined : activityFor(effective, input.style, variant);
  return { text, activity, source: 'local' };
}

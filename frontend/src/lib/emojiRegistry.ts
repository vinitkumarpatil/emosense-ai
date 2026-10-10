// Centralized, extensible emoji registry.
//
// IMPORTANT distinction: this is a *general* Unicode emoji library for decorative
// use (e.g. the companion chat input). It is intentionally separate from the
// seven facial-expression classes the ML model can actually predict (see
// `emotionMapping.ts`). Having hundreds of emojis here does NOT mean the model
// recognizes hundreds of emotions.
//
// Rendering uses the platform's native Unicode emoji font, so no per-emoji image
// assets are needed and glyphs stay consistent per OS/browser.

export interface EmojiEntry {
  char: string;
  name: string;
}

export interface EmojiCategory {
  id: string;
  label: string;
  emojis: EmojiEntry[];
}

export const EMOJI_CATEGORIES: EmojiCategory[] = [
  {
    id: 'faces',
    label: 'Faces',
    emojis: [
      { char: '😀', name: 'grinning face' },
      { char: '😃', name: 'smiley happy' },
      { char: '😄', name: 'happy grin' },
      { char: '😁', name: 'beaming grin' },
      { char: '😆', name: 'laughing' },
      { char: '😅', name: 'sweat smile' },
      { char: '🤣', name: 'rolling laughing' },
      { char: '😂', name: 'joy tears laugh' },
      { char: '🙂', name: 'slight smile' },
      { char: '🙃', name: 'upside down' },
      { char: '😉', name: 'wink' },
      { char: '😊', name: 'blush smile' },
      { char: '😇', name: 'innocent halo' },
      { char: '🥰', name: 'love hearts' },
      { char: '😍', name: 'heart eyes' },
      { char: '😘', name: 'blow kiss' },
      { char: '😜', name: 'winking tongue' },
      { char: '🤪', name: 'zany goofy' },
      { char: '🤗', name: 'hugging' },
      { char: '🤔', name: 'thinking' },
      { char: '🤨', name: 'raised eyebrow skeptical' },
      { char: '😐', name: 'neutral' },
      { char: '😑', name: 'expressionless' },
      { char: '😶', name: 'no mouth speechless' },
      { char: '😏', name: 'smirk' },
      { char: '😒', name: 'unamused' },
      { char: '🙄', name: 'eye roll' },
      { char: '😬', name: 'grimace awkward' },
      { char: '😔', name: 'pensive sad' },
      { char: '😪', name: 'sleepy' },
      { char: '😴', name: 'sleeping' },
      { char: '😌', name: 'relieved calm' },
      { char: '😓', name: 'downcast sweat' },
      { char: '😕', name: 'confused' },
      { char: '🙁', name: 'slight frown' },
      { char: '☹️', name: 'frowning sad' },
      { char: '😣', name: 'persevering' },
      { char: '😖', name: 'confounded' },
      { char: '😞', name: 'disappointed' },
      { char: '😟', name: 'worried' },
      { char: '😢', name: 'crying sad' },
      { char: '😭', name: 'loudly crying sob' },
      { char: '😤', name: 'huffing frustrated' },
      { char: '😠', name: 'angry' },
      { char: '😡', name: 'enraged mad' },
      { char: '🤬', name: 'cursing angry' },
      { char: '😨', name: 'fearful scared' },
      { char: '😧', name: 'anguished' },
      { char: '😦', name: 'frowning open' },
      { char: '😮', name: 'surprised open mouth' },
      { char: '😲', name: 'astonished shocked' },
      { char: '😳', name: 'flushed embarrassed' },
      { char: '🥺', name: 'pleading' },
      { char: '😱', name: 'screaming fear' },
      { char: '😖', name: 'distressed' },
      { char: '🤢', name: 'nauseated disgusted' },
      { char: '🤮', name: 'vomiting sick' },
      { char: '🥳', name: 'party celebrate' },
      { char: '😎', name: 'cool sunglasses' },
      { char: '🤓', name: 'nerd' },
      { char: '😷', name: 'mask sick' },
    ],
  },
  {
    id: 'gestures',
    label: 'Gestures',
    emojis: [
      { char: '👍', name: 'thumbs up' },
      { char: '👎', name: 'thumbs down' },
      { char: '👏', name: 'clap applause' },
      { char: '🙌', name: 'raising hands celebrate' },
      { char: '🙏', name: 'pray thanks please' },
      { char: '🤝', name: 'handshake deal' },
      { char: '✌️', name: 'victory peace' },
      { char: '🤞', name: 'fingers crossed luck' },
      { char: '👋', name: 'wave hello bye' },
      { char: '🤙', name: 'call me' },
      { char: '💪', name: 'strong muscle' },
      { char: '👊', name: 'fist bump' },
      { char: '✊', name: 'raised fist' },
      { char: '👌', name: 'ok perfect' },
      { char: '🫶', name: 'heart hands love' },
      { char: '🤟', name: 'love you gesture' },
      { char: '👐', name: 'open hands' },
      { char: '🫰', name: 'finger heart' },
    ],
  },
  {
    id: 'celebration',
    label: 'Celebration',
    emojis: [
      { char: '🎉', name: 'party popper celebrate' },
      { char: '🎊', name: 'confetti ball' },
      { char: '🥳', name: 'party face' },
      { char: '🎈', name: 'balloon' },
      { char: '🎂', name: 'birthday cake' },
      { char: '🎁', name: 'gift present' },
      { char: '🏆', name: 'trophy win' },
      { char: '🥇', name: 'gold medal first' },
      { char: '🎆', name: 'fireworks' },
      { char: '✨', name: 'sparkles shine' },
      { char: '🌟', name: 'glowing star' },
      { char: '⭐', name: 'star' },
      { char: '🎇', name: 'sparkler' },
      { char: '🪅', name: 'piñata' },
      { char: '🎵', name: 'music note' },
      { char: '🔥', name: 'fire lit' },
    ],
  },
  {
    id: 'nature',
    label: 'Nature',
    emojis: [
      { char: '🌞', name: 'sun face' },
      { char: '🌈', name: 'rainbow' },
      { char: '⛅', name: 'sun cloud' },
      { char: '🌧️', name: 'rain cloud' },
      { char: '❄️', name: 'snowflake' },
      { char: '🌙', name: 'crescent moon' },
      { char: '🌊', name: 'wave ocean' },
      { char: '🌸', name: 'cherry blossom' },
      { char: '🌼', name: 'blossom flower' },
      { char: '🌻', name: 'sunflower' },
      { char: '🌹', name: 'rose' },
      { char: '🌳', name: 'tree' },
      { char: '🍀', name: 'four leaf clover luck' },
      { char: '🐶', name: 'dog puppy' },
      { char: '🐱', name: 'cat' },
      { char: '🦋', name: 'butterfly' },
      { char: '🐼', name: 'panda' },
      { char: '🦊', name: 'fox' },
    ],
  },
  {
    id: 'food',
    label: 'Food',
    emojis: [
      { char: '🍏', name: 'green apple' },
      { char: '🍎', name: 'red apple' },
      { char: '🍌', name: 'banana' },
      { char: '🍓', name: 'strawberry' },
      { char: '🍉', name: 'watermelon' },
      { char: '🍕', name: 'pizza' },
      { char: '🍔', name: 'burger' },
      { char: '🍟', name: 'fries' },
      { char: '🌮', name: 'taco' },
      { char: '🍜', name: 'noodles ramen' },
      { char: '🍣', name: 'sushi' },
      { char: '🍩', name: 'donut' },
      { char: '🍪', name: 'cookie' },
      { char: '🍫', name: 'chocolate' },
      { char: '☕', name: 'coffee' },
      { char: '🍵', name: 'tea' },
      { char: '🧋', name: 'bubble tea' },
      { char: '🥤', name: 'soda drink' },
    ],
  },
  {
    id: 'activities',
    label: 'Activities',
    emojis: [
      { char: '⚽', name: 'soccer football' },
      { char: '🏀', name: 'basketball' },
      { char: '🏈', name: 'american football' },
      { char: '🎾', name: 'tennis' },
      { char: '🏐', name: 'volleyball' },
      { char: '🎮', name: 'video game controller' },
      { char: '🎧', name: 'headphones music' },
      { char: '🎸', name: 'guitar' },
      { char: '🎨', name: 'art palette paint' },
      { char: '📚', name: 'books study' },
      { char: '✏️', name: 'pencil write' },
      { char: '🏃', name: 'running' },
      { char: '🧘', name: 'meditation yoga calm' },
      { char: '🚴', name: 'cycling bike' },
      { char: '🏆', name: 'win trophy' },
      { char: '🎯', name: 'target goal' },
    ],
  },
  {
    id: 'objects',
    label: 'Objects',
    emojis: [
      { char: '💡', name: 'lightbulb idea' },
      { char: '📱', name: 'phone mobile' },
      { char: '💻', name: 'laptop computer' },
      { char: '⌚', name: 'watch' },
      { char: '📷', name: 'camera' },
      { char: '🔋', name: 'battery' },
      { char: '🔑', name: 'key' },
      { char: '🧭', name: 'compass' },
      { char: '⏰', name: 'alarm clock time' },
      { char: '📈', name: 'chart up growth' },
      { char: '✅', name: 'check done' },
      { char: '❌', name: 'cross wrong' },
      { char: '❓', name: 'question' },
      { char: '💬', name: 'speech bubble chat' },
      { char: '🔔', name: 'bell notification' },
      { char: '🧠', name: 'brain mind' },
    ],
  },
  {
    id: 'symbols',
    label: 'Hearts & Symbols',
    emojis: [
      { char: '❤️', name: 'red heart love' },
      { char: '🧡', name: 'orange heart' },
      { char: '💛', name: 'yellow heart' },
      { char: '💚', name: 'green heart' },
      { char: '💙', name: 'blue heart' },
      { char: '💜', name: 'purple heart' },
      { char: '🖤', name: 'black heart' },
      { char: '🤍', name: 'white heart' },
      { char: '💖', name: 'sparkling heart' },
      { char: '💗', name: 'growing heart' },
      { char: '💔', name: 'broken heart' },
      { char: '💯', name: 'hundred points' },
      { char: '☮️', name: 'peace' },
      { char: '♻️', name: 'recycle' },
      { char: '⚡', name: 'lightning energy' },
      { char: '🌀', name: 'cyclone spiral' },
    ],
  },
];

/** Flat list of every emoji across all categories. */
export const ALL_EMOJIS: EmojiEntry[] = EMOJI_CATEGORIES.flatMap((c) => c.emojis);

/** Case-insensitive search over emoji names/keywords. */
export function searchEmojis(query: string): EmojiEntry[] {
  const q = query.trim().toLowerCase();
  if (!q) return ALL_EMOJIS;
  const tokens = q.split(/\s+/);
  return ALL_EMOJIS.filter((e) =>
    tokens.every((t) => e.name.toLowerCase().includes(t) || e.char === t)
  );
}

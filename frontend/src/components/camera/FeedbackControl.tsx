import { useState } from 'react';
import { EMOTION_VISUALS } from '../../lib/emotionMapping';
import { EMOTION_LABELS, type EmotionLabel } from '../../types/emotion';
import type { FeedbackKind } from '../../context/AppStateContext';
import { Icon } from '../ui/Icon';

/**
 * Optional, consent-based feedback. Users say whether the prediction looked
 * right; if not, they can supply the correct expression. Only aggregate counts
 * and corrected labels are stored (when session saving is on) — never frames.
 */
export function FeedbackControl({
  onFeedback,
}: {
  onFeedback: (kind: FeedbackKind, correctedLabel?: EmotionLabel) => void;
}) {
  const [picking, setPicking] = useState(false);
  const [done, setDone] = useState<string | null>(null);

  const ack = (msg: string) => {
    setDone(msg);
    setPicking(false);
    window.setTimeout(() => setDone(null), 2600);
  };

  return (
    <div>
      <div className="mb-2 flex items-center justify-between gap-2">
        <span className="label">Was this accurate?</span>
        {done && <span className="text-xs text-emerald-300">{done}</span>}
      </div>

      {picking ? (
        <div>
          <p className="mb-2 text-xs text-slate-400">Which expression was it really?</p>
          <div className="flex flex-wrap gap-1.5">
            {EMOTION_LABELS.map((label) => (
              <button
                key={label}
                type="button"
                onClick={() => {
                  onFeedback('incorrect', label);
                  ack(`Logged “${EMOTION_VISUALS[label].title}” — thanks!`);
                }}
                className="flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/[0.03] px-2.5 py-1.5 text-xs capitalize text-slate-300 transition hover:bg-white/[0.08] focus:outline-none focus-visible:ring-2 focus-visible:ring-accent-violet/70"
              >
                <span aria-hidden>{EMOTION_VISUALS[label].emoji}</span>
                {label}
              </button>
            ))}
            <button
              type="button"
              onClick={() => setPicking(false)}
              className="rounded-lg px-2.5 py-1.5 text-xs text-slate-500 hover:text-slate-300"
            >
              Cancel
            </button>
          </div>
        </div>
      ) : (
        <div className="flex flex-wrap gap-1.5">
          <button
            type="button"
            className="btn-ghost !px-3 !py-1.5 text-xs"
            onClick={() => {
              onFeedback('correct');
              ack('Thanks for confirming!');
            }}
          >
            <Icon name="check" size={14} /> Correct
          </button>
          <button
            type="button"
            className="btn-ghost !px-3 !py-1.5 text-xs"
            onClick={() => setPicking(true)}
          >
            <Icon name="close" size={14} /> Not quite
          </button>
          <button
            type="button"
            className="btn-ghost !px-3 !py-1.5 text-xs"
            onClick={() => {
              onFeedback('uncertain');
              ack('Noted as unclear.');
            }}
          >
            🤷 Unclear
          </button>
        </div>
      )}

      <p className="mt-2 text-xs text-slate-500">
        Lighting, camera angle, glasses, and individual or cultural differences
        can all affect predictions. Feedback is stored only as anonymous counts.
      </p>
    </div>
  );
}

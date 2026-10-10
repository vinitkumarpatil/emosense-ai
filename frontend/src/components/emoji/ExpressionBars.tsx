import { EMOTION_VISUALS } from '../../lib/emotionMapping';
import { EMOTION_LABELS, type ExpressionScores } from '../../types/emotion';

/** Compact live readout of the full expression probability distribution. */
export function ExpressionBars({
  scores,
  highlight,
}: {
  scores: ExpressionScores | null;
  highlight?: string;
}) {
  const ordered = [...EMOTION_LABELS].sort((a, b) =>
    scores ? scores[b] - scores[a] : 0
  );

  return (
    <ul className="space-y-2">
      {ordered.map((label) => {
        const v = EMOTION_VISUALS[label];
        const pct = scores ? Math.round(scores[label] * 100) : 0;
        const isTop = highlight === label;
        return (
          <li key={label} className="flex items-center gap-3">
            <span className="w-6 text-center text-base" aria-hidden>
              {v.emoji}
            </span>
            <span
              className={`w-20 text-xs capitalize ${isTop ? 'font-semibold text-white' : 'text-slate-400'}`}
            >
              {label}
            </span>
            <div className="h-2 flex-1 overflow-hidden rounded-full bg-white/10">
              <div
                className="h-full rounded-full transition-all duration-300"
                style={{ width: `${pct}%`, background: v.color }}
              />
            </div>
            <span className="w-9 text-right text-xs tabular-nums text-slate-400">{pct}%</span>
          </li>
        );
      })}
    </ul>
  );
}

import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { useEffect, useRef, useState } from 'react';
import { visualFor } from '../../lib/emotionMapping';
import type { EmotionPrediction } from '../../types/emotion';

interface StreamItem {
  id: number;
  key: string; // emotion label, or 'uncertain'
  emoji: string;
  title: string;
  color: string;
  confidence: number | null;
}

const RING = 2 * Math.PI * 45;
const MAX_ITEMS = 6;
const RESAMPLE_MS = 2200; // push a fresh item at least this often while stable

/**
 * A vertical, animated stream of the model's recent expression predictions.
 * The newest prediction sits at the bottom and is the most prominent (with a
 * confidence ring); older ones rise and fade. New items are added only when the
 * prediction changes or a short interval elapses — never random, always driven
 * by real model output. Fully contained; respects reduced-motion.
 */
export function EmotionStream({
  prediction,
  active,
}: {
  prediction: EmotionPrediction | null;
  active: boolean;
}) {
  const reduce = useReducedMotion();
  const [items, setItems] = useState<StreamItem[]>([]);
  const idRef = useRef(0);
  const lastKeyRef = useRef<string | null>(null);
  const lastPushRef = useRef(0);

  useEffect(() => {
    if (!active) {
      setItems([]);
      lastKeyRef.current = null;
      lastPushRef.current = 0;
      return;
    }
    if (!prediction) return;

    const key = prediction.uncertain ? 'uncertain' : prediction.label;
    const now = Date.now();
    const changed = key !== lastKeyRef.current;
    const stale = now - lastPushRef.current > RESAMPLE_MS;
    if (!changed && !stale) return;

    const v = visualFor(prediction.label, prediction.uncertain);
    const item: StreamItem = {
      id: idRef.current++,
      key,
      emoji: v.emoji,
      title: v.title,
      color: v.color,
      confidence: prediction.uncertain ? null : prediction.confidence,
    };
    lastKeyRef.current = key;
    lastPushRef.current = now;
    setItems((prev) => [item, ...prev].slice(0, MAX_ITEMS));
  }, [prediction, active]);

  const newest = items[0];

  return (
    <div className="relative flex h-full min-h-[320px] flex-col">
      {/* soft fade at the top edge so rising emojis dissolve, not clip */}
      <div className="pointer-events-none absolute inset-x-0 top-0 z-10 h-20 bg-gradient-to-b from-navy-900/90 to-transparent" />

      {!active || items.length === 0 ? (
        <div className="grid flex-1 place-items-center text-center">
          <div>
            <div className="text-5xl opacity-40">🙂</div>
            <p className="mt-3 text-sm text-slate-500">
              {active ? 'Looking for a clear expression…' : 'Start the camera to begin the stream.'}
            </p>
          </div>
        </div>
      ) : (
        <div className="flex flex-1 flex-col-reverse items-center justify-start gap-2 overflow-hidden pb-2">
          <AnimatePresence initial={false}>
            {items.map((item, i) => {
              const isNewest = i === 0;
              const scale = Math.max(0.42, 1 - i * 0.16);
              const opacity = Math.max(0.25, 1 - i * 0.18);
              return (
                <motion.div
                  key={item.id}
                  layout={!reduce}
                  initial={reduce ? { opacity: 0 } : { opacity: 0, y: 24, scale: scale * 0.8 }}
                  animate={{ opacity, y: 0, scale }}
                  exit={reduce ? { opacity: 0 } : { opacity: 0, y: -16, scale: scale * 0.7 }}
                  transition={{ type: 'spring', stiffness: 260, damping: 26 }}
                  className="relative grid place-items-center"
                  style={{ zIndex: MAX_ITEMS - i }}
                >
                  {isNewest ? (
                    <div className="relative grid h-28 w-28 place-items-center">
                      <svg viewBox="0 0 100 100" className="absolute inset-0 -rotate-90">
                        <circle cx="50" cy="50" r="45" fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth="5" />
                        {item.confidence !== null && (
                          <circle
                            cx="50"
                            cy="50"
                            r="45"
                            fill="none"
                            stroke={item.color}
                            strokeWidth="5"
                            strokeLinecap="round"
                            strokeDasharray={RING}
                            strokeDashoffset={RING * (1 - item.confidence)}
                            style={{ transition: 'stroke-dashoffset 0.4s ease' }}
                          />
                        )}
                      </svg>
                      <span className="text-6xl" role="img" aria-label={item.title}>
                        {item.emoji}
                      </span>
                    </div>
                  ) : (
                    <span className="select-none" style={{ fontSize: `${scale * 3.5}rem` }} aria-hidden>
                      {item.emoji}
                    </span>
                  )}
                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>
      )}

      {/* Current status line */}
      <div className="mt-3 border-t border-white/10 pt-3 text-center">
        {active && newest ? (
          <div className="flex items-center justify-center gap-2">
            <span className="text-base font-semibold text-white">{newest.title}</span>
            {newest.confidence !== null ? (
              <span className="pill" style={{ color: newest.color }}>
                {Math.round(newest.confidence * 100)}%
              </span>
            ) : (
              <span className="pill text-slate-400">low confidence</span>
            )}
          </div>
        ) : (
          <span className="text-sm text-slate-500">No reading yet</span>
        )}
      </div>
    </div>
  );
}

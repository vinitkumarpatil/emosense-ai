import { useEffect, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { useAppState } from '../../context/AppStateContext';
import { Icon, type IconName } from '../ui/Icon';

interface Step {
  icon: IconName;
  art: string;
  title: string;
  body: string;
}

const STEPS: Step[] = [
  {
    icon: 'logo',
    art: '👋',
    title: 'Welcome to EmoSense AI',
    body: 'A calm, on-device companion that reads your facial expressions and mirrors them with a live emoji. Let’s take 20 seconds to see how it works.',
  },
  {
    icon: 'camera',
    art: '🎥',
    title: 'Camera & face detection',
    body: 'Your webcam only turns on when you press Start and allow access. A face detector finds your face, and everything runs locally in your browser.',
  },
  {
    icon: 'sparkles',
    art: '🧠',
    title: 'It predicts expressions, not feelings',
    body: 'A pretrained model guesses your visible facial expression (like happy or surprised). It can be wrong — lighting, angle, and individual differences all matter. It never diagnoses anything.',
  },
  {
    icon: 'play',
    art: '🟢',
    title: 'Start and stop anytime',
    body: 'Use Start camera / Stop camera on the Live page. Stopping instantly releases the camera, and leaving the page stops it too.',
  },
  {
    icon: 'chat',
    art: '😊',
    title: 'Emoji stream & companion',
    body: 'Watch the expression stream and confidence update live, then chat with the AI companion in the tone you prefer. What you tell it always beats the camera’s guess.',
  },
  {
    icon: 'shield',
    art: '🔒',
    title: 'Your privacy',
    body: 'No video or images are ever recorded or uploaded. Nothing is saved unless you opt in under Settings. The optional AI backend only receives short text you choose to send.',
  },
];

export function Onboarding() {
  const { onboardingOpen, completeOnboarding } = useAppState();
  const reduce = useReducedMotion();
  const [i, setI] = useState(0);

  useEffect(() => {
    if (onboardingOpen) setI(0);
  }, [onboardingOpen]);

  useEffect(() => {
    if (!onboardingOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') completeOnboarding();
      else if (e.key === 'ArrowRight') setI((v) => Math.min(STEPS.length - 1, v + 1));
      else if (e.key === 'ArrowLeft') setI((v) => Math.max(0, v - 1));
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [onboardingOpen, completeOnboarding]);

  if (!onboardingOpen) return null;

  const step = STEPS[i];
  const isLast = i === STEPS.length - 1;

  return (
    <div className="fixed inset-0 z-[100] grid place-items-center bg-navy-950/80 p-4 backdrop-blur-sm">
      <motion.div
        role="dialog"
        aria-modal="true"
        aria-label="Getting started"
        initial={reduce ? false : { opacity: 0, scale: 0.96, y: 10 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        className="glass-strong w-full max-w-md p-6 sm:p-8"
      >
        <div className="flex items-center justify-between">
          <span className="pill">
            Step {i + 1} of {STEPS.length}
          </span>
          <button
            type="button"
            onClick={completeOnboarding}
            className="text-xs text-slate-400 hover:text-white"
          >
            Skip tutorial
          </button>
        </div>

        <div className="mt-6 min-h-[220px]">
          <AnimatePresence mode="wait">
            <motion.div
              key={i}
              initial={reduce ? false : { opacity: 0, x: 24 }}
              animate={{ opacity: 1, x: 0 }}
              exit={reduce ? { opacity: 0 } : { opacity: 0, x: -24 }}
              transition={{ duration: 0.25 }}
              className="text-center"
            >
              <div className="mx-auto grid h-20 w-20 place-items-center rounded-2xl bg-gradient-to-br from-accent-violet/30 to-accent-blue/20 text-4xl">
                {step.art}
              </div>
              <h2 className="mt-5 flex items-center justify-center gap-2 text-xl font-bold text-white">
                <Icon name={step.icon} size={18} className="text-accent-violet" />
                {step.title}
              </h2>
              <p className="mx-auto mt-2 max-w-sm text-sm leading-relaxed text-slate-300">
                {step.body}
              </p>
            </motion.div>
          </AnimatePresence>
        </div>

        <div className="mt-6 flex items-center justify-center gap-1.5">
          {STEPS.map((_, idx) => (
            <button
              key={idx}
              type="button"
              aria-label={`Go to step ${idx + 1}`}
              onClick={() => setI(idx)}
              className={`h-1.5 rounded-full transition-all ${
                idx === i ? 'w-6 bg-accent-violet' : 'w-1.5 bg-white/20 hover:bg-white/40'
              }`}
            />
          ))}
        </div>

        <div className="mt-6 flex items-center justify-between gap-3">
          <button
            type="button"
            className="btn-ghost"
            onClick={() => setI((v) => Math.max(0, v - 1))}
            disabled={i === 0}
          >
            Back
          </button>
          {isLast ? (
            <button type="button" className="btn-primary" onClick={completeOnboarding}>
              <Icon name="check" size={16} /> Get started
            </button>
          ) : (
            <button type="button" className="btn-primary" onClick={() => setI((v) => v + 1)}>
              Next
            </button>
          )}
        </div>
      </motion.div>
    </div>
  );
}

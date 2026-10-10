import { Link } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import { Icon } from '../components/ui/Icon';
import { Disclaimer } from '../components/ui/primitives';

const STEPS = [
  {
    icon: 'camera' as const,
    title: 'You start the camera',
    body: 'Nothing turns on until you click Start and grant permission. Video is analyzed on your device.',
  },
  {
    icon: 'sparkles' as const,
    title: 'A real model reads expressions',
    body: 'A pretrained CNN predicts a facial-expression class and confidence — not your private feelings.',
  },
  {
    icon: 'chat' as const,
    title: 'A companion responds kindly',
    body: 'Pick a tone and chat. It prefers what you tell it over any camera guess, and works offline.',
  },
];

export default function Home() {
  const reduce = useReducedMotion();
  return (
    <div className="space-y-8">
      <motion.section
        initial={reduce ? false : { opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="glass-strong relative overflow-hidden p-8 sm:p-12"
      >
        <div className="pointer-events-none absolute -right-16 -top-16 h-64 w-64 rounded-full bg-accent-violet/20 blur-3xl" />
        <div className="relative max-w-2xl">
          <span className="pill mb-4">
            <Icon name="shield" size={14} /> Private by design · on-device
          </span>
          <h1 className="text-3xl font-extrabold leading-tight text-white sm:text-5xl">
            Your emotion-aware{' '}
            <span className="bg-gradient-to-r from-accent-violet to-accent-cyan bg-clip-text text-transparent">
              AI companion
            </span>
          </h1>
          <p className="mt-4 text-base text-slate-300 sm:text-lg">
            EmoSense reads your facial expressions in real time and mirrors them
            with a living emoji — then offers a gentle, context-aware chat. All
            vision runs locally in your browser.
          </p>
          <div className="mt-7 flex flex-wrap gap-3">
            <Link to="/live" className="btn-primary">
              <Icon name="play" size={16} /> Launch live demo
            </Link>
            <Link to="/companion" className="btn-ghost">
              <Icon name="chat" size={16} /> Meet the companion
            </Link>
          </div>
        </div>
      </motion.section>

      <section className="grid gap-4 sm:grid-cols-3">
        {STEPS.map((s, i) => (
          <motion.div
            key={s.title}
            initial={reduce ? false : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.05 * i }}
            className="glass p-5"
          >
            <span className="grid h-10 w-10 place-items-center rounded-xl bg-white/5 text-accent-violet">
              <Icon name={s.icon} size={20} />
            </span>
            <h3 className="mt-3 font-semibold text-white">{s.title}</h3>
            <p className="mt-1 text-sm text-slate-400">{s.body}</p>
          </motion.div>
        ))}
      </section>

      <Disclaimer>
        EmoSense predicts <strong>facial expressions</strong>, which are not a
        reliable measure of what you actually feel inside. It does not diagnose
        any condition. Treat every reading as a model’s best guess that can be
        wrong due to lighting, pose, and individual differences.
      </Disclaimer>
    </div>
  );
}

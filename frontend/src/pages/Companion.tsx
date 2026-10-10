import { useEffect, useRef, useState } from 'react';
import { useAppState } from '../context/AppStateContext';
import { useCompanion } from '../hooks/useCompanion';
import { PageHeader } from '../components/layout/PageHeader';
import { Panel, Segmented } from '../components/ui/primitives';
import { Icon } from '../components/ui/Icon';
import { EmojiPicker } from '../components/ui/EmojiPicker';
import { EMOTION_VISUALS, visualFor } from '../lib/emotionMapping';
import { styleLabel } from '../lib/companion';
import {
  COMPANION_STYLES,
  EMOTION_LABELS,
  type ChatMessage,
  type CompanionActivity,
} from '../types/emotion';

export default function Companion() {
  const { settings, updateSettings, lastPrediction } = useAppState();
  const { chat, send, sending, backendActive, clearChat } = useCompanion();
  const [text, setText] = useState('');
  const [pickerOpen, setPickerOpen] = useState(false);
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chat.length, sending]);

  const submit = async () => {
    const value = text;
    setText('');
    await send({ userText: value });
  };

  const detected = lastPrediction
    ? visualFor(lastPrediction.label, lastPrediction.uncertain)
    : null;

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Companion"
        title="AI Companion"
        description="Chat in a tone that suits you. It prefers what you say over any camera guess, and runs locally unless you opt into an AI backend."
      />

      <div className="grid gap-5 lg:grid-cols-[320px_1fr]">
        <div className="space-y-5">
          <Panel title="Response style" icon={<Icon name="sparkles" size={18} />}>
            <Segmented
              ariaLabel="Companion response style"
              value={settings.companionStyle}
              onChange={(v) => updateSettings({ companionStyle: v })}
              options={COMPANION_STYLES.map((s) => ({ value: s, label: styleLabel(s) }))}
            />
          </Panel>

          <Panel
            title="Tell me your actual mood"
            subtitle="This overrides the camera guess"
            icon={<Icon name="chat" size={18} />}
          >
            <div className="flex flex-wrap gap-1.5">
              {EMOTION_LABELS.map((label) => (
                <button
                  key={label}
                  type="button"
                  onClick={() => send({ selfReportedMood: label })}
                  className="flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/[0.03] px-2.5 py-1.5 text-xs capitalize text-slate-300 transition hover:bg-white/[0.08]"
                >
                  <span aria-hidden>{EMOTION_VISUALS[label].emoji}</span>
                  {label}
                </button>
              ))}
            </div>
          </Panel>

          <Panel title="Context" icon={<Icon name="info" size={18} />}>
            <div className="space-y-2 text-sm text-slate-400">
              <div className="flex items-center justify-between">
                <span>Last camera reading</span>
                <span className="pill">
                  {detected ? `${detected.emoji} ${detected.title}` : 'none yet'}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span>Replies from</span>
                <span className="pill">
                  {backendActive ? 'AI backend' : 'Local engine'}
                </span>
              </div>
            </div>
            {!backendActive && (
              <p className="mt-3 text-xs text-slate-500">
                No AI key needed — the built-in local companion is active. Enable
                an AI backend in Settings for richer replies.
              </p>
            )}
          </Panel>
        </div>

        <Panel className="flex min-h-[520px] flex-col" title="Conversation"
          actions={
            chat.length > 0 ? (
              <button className="btn-ghost !px-3 !py-1.5 text-xs" onClick={clearChat}>
                <Icon name="trash" size={14} /> Clear
              </button>
            ) : undefined
          }
        >
          <div className="flex-1 space-y-3 overflow-y-auto pr-1">
            {chat.length === 0 ? (
              <EmptyChat onQuickStart={() => send({})} />
            ) : (
              chat.map((m) => <Bubble key={m.id} message={m} />)
            )}
            {sending && <TypingDots />}
            <div ref={endRef} />
          </div>

          <form
            className="relative mt-3 flex items-center gap-2 border-t border-white/10 pt-3"
            onSubmit={(e) => {
              e.preventDefault();
              void submit();
            }}
          >
            <input
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="Type how you're doing…"
              aria-label="Message to companion"
              className="flex-1 rounded-xl border border-white/10 bg-white/[0.04] px-4 py-2.5 text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none focus-visible:ring-2 focus-visible:ring-accent-violet/70"
            />
            <button
              type="button"
              onClick={() => setPickerOpen((o) => !o)}
              aria-label="Insert emoji"
              aria-expanded={pickerOpen}
              className="btn-ghost !px-3"
            >
              <span className="text-lg leading-none">😀</span>
            </button>
            <button
              type="submit"
              className="btn-primary !px-3.5"
              aria-label="Send message"
              disabled={sending}
            >
              <Icon name="send" size={18} />
            </button>
            {pickerOpen && (
              <EmojiPicker
                onSelect={(c) => setText((t) => t + c)}
                onClose={() => setPickerOpen(false)}
              />
            )}
          </form>
        </Panel>
      </div>
    </div>
  );
}

function EmptyChat({ onQuickStart }: { onQuickStart: () => void }) {
  return (
    <div className="grid h-full place-items-center py-10 text-center">
      <div className="max-w-sm">
        <div className="text-4xl">💬</div>
        <h3 className="mt-3 font-semibold text-white">Say hello</h3>
        <p className="mt-1 text-sm text-slate-400">
          I’ll respond based on your chosen tone and your last camera reading —
          or just tell me how you really feel.
        </p>
        <button className="btn-ghost mx-auto mt-4" onClick={onQuickStart}>
          <Icon name="sparkles" size={16} /> Check in on me
        </button>
      </div>
    </div>
  );
}

function Bubble({ message }: { message: ChatMessage }) {
  const isUser = message.role === 'user';
  return (
    <div className={`flex ${isUser ? 'justify-end' : 'justify-start'}`}>
      <div className={`max-w-[85%] ${isUser ? 'order-2' : ''}`}>
        <div
          className={
            isUser
              ? 'rounded-2xl rounded-br-sm bg-gradient-to-r from-accent-violet to-accent-blue px-4 py-2.5 text-sm text-white'
              : 'rounded-2xl rounded-bl-sm border border-white/10 bg-white/[0.04] px-4 py-2.5 text-sm text-slate-200'
          }
        >
          {message.text}
        </div>
        {message.activity && <ActivityCard activity={message.activity} />}
        {!isUser && message.source && (
          <div className="mt-1 pl-1 text-[10px] uppercase tracking-wider text-slate-500">
            {message.source === 'llm' ? 'AI backend' : 'local companion'}
          </div>
        )}
      </div>
    </div>
  );
}

function ActivityCard({ activity }: { activity: CompanionActivity }) {
  return (
    <div className="mt-2 rounded-xl border border-accent-violet/20 bg-accent-violet/[0.07] p-3">
      <div className="text-xs font-semibold text-accent-violet">{activity.title}</div>
      <ol className="mt-1.5 list-decimal space-y-1 pl-4 text-xs text-slate-300">
        {activity.steps.map((step, i) => (
          <li key={i}>{step}</li>
        ))}
      </ol>
    </div>
  );
}

function TypingDots() {
  return (
    <div className="flex justify-start">
      <div className="flex gap-1 rounded-2xl border border-white/10 bg-white/[0.04] px-4 py-3">
        {[0, 1, 2].map((i) => (
          <span
            key={i}
            className="h-1.5 w-1.5 animate-bounce rounded-full bg-slate-400"
            style={{ animationDelay: `${i * 0.15}s` }}
          />
        ))}
      </div>
    </div>
  );
}

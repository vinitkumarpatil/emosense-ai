import { useEffect, useState } from 'react';
import { useAppState } from '../context/AppStateContext';
import { fetchBackendHealth, type BackendHealth } from '../lib/api';
import { styleLabel } from '../lib/companion';
import { PageHeader } from '../components/layout/PageHeader';
import { Panel, Toggle, RangeSlider, Segmented, Disclaimer } from '../components/ui/primitives';
import { Icon } from '../components/ui/Icon';
import { COMPANION_STYLES } from '../types/emotion';

export default function Settings() {
  const { settings, updateSettings, resetSettings, clearAllData, openOnboarding } = useAppState();
  const [health, setHealth] = useState<BackendHealth | null>(null);
  const [probing, setProbing] = useState(false);

  useEffect(() => {
    if (!settings.allowBackendAI) {
      setHealth(null);
      return;
    }
    const ac = new AbortController();
    setProbing(true);
    void fetchBackendHealth(ac.signal)
      .then(setHealth)
      .finally(() => setProbing(false));
    return () => ac.abort();
  }, [settings.allowBackendAI]);

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Settings"
        title="Settings"
        description="Tune the on-device analysis, companion behavior, and your privacy choices."
        actions={
          <div className="flex flex-wrap gap-2">
            <button className="btn-ghost" onClick={openOnboarding}>
              <Icon name="info" size={16} /> Replay tutorial
            </button>
            <button className="btn-ghost" onClick={resetSettings}>
              <Icon name="refresh" size={16} /> Reset to defaults
            </button>
          </div>
        }
      />

      <Panel title="Analysis" subtitle="Controls the on-device model loop" icon={<Icon name="camera" size={18} />}>
        <RangeSlider
          label="Analysis rate"
          value={settings.fps}
          min={1}
          max={15}
          step={1}
          onChange={(v) => updateSettings({ fps: v })}
          format={(v) => `${v} fps`}
        />
        <p className="mb-2 text-xs text-slate-500">
          Lower rates use less CPU and battery. 4–6 fps is plenty for smooth emoji.
        </p>
        <RangeSlider
          label="Confidence threshold"
          value={settings.confidenceThreshold}
          min={0.3}
          max={0.9}
          step={0.05}
          onChange={(v) => updateSettings({ confidenceThreshold: v })}
          format={(v) => `${Math.round(v * 100)}%`}
        />
        <p className="mb-2 text-xs text-slate-500">
          Below this, a prediction is shown as “not sure” instead of a definite label.
        </p>
        <RangeSlider
          label="Smoothing"
          value={settings.smoothingAlpha}
          min={0.05}
          max={0.9}
          step={0.05}
          onChange={(v) => updateSettings({ smoothingAlpha: v })}
          format={(v) => (v < 0.3 ? 'Smoother' : v > 0.6 ? 'Snappier' : 'Balanced')}
        />
        <RangeSlider
          label="Decisiveness (margin)"
          value={settings.minMargin}
          min={0.05}
          max={0.4}
          step={0.01}
          onChange={(v) => updateSettings({ minMargin: v })}
          format={(v) => `${Math.round(v * 100)}% gap`}
        />
        <p className="mb-2 text-xs text-slate-500">
          How far ahead the top expression must be before it’s committed. Higher
          values avoid forcing a label when two expressions are close (e.g. an
          open mouth that’s between happy and surprised).
        </p>
        <RangeSlider
          label="Stability (hysteresis)"
          value={settings.stabilityFrames}
          min={1}
          max={10}
          step={1}
          onChange={(v) => updateSettings({ stabilityFrames: v })}
          format={(v) => `${v} frame${v === 1 ? '' : 's'}`}
        />
        <p className="mb-2 text-xs text-slate-500">
          How many consecutive frames a new expression must lead before the emoji
          switches. Higher is steadier; lower reacts faster.
        </p>
        <div className="mt-2 divide-y divide-white/5">
          <Toggle
            label="Mirror preview"
            description="Flip the video like a selfie camera."
            checked={settings.mirror}
            onChange={(v) => updateSettings({ mirror: v })}
          />
          <Toggle
            label="Show face overlay"
            description="Draw the detector box and 68 landmarks over the video."
            checked={settings.showOverlay}
            onChange={(v) => updateSettings({ showOverlay: v })}
          />
        </div>
      </Panel>

      <Panel title="Companion" subtitle="Default tone for AI replies" icon={<Icon name="chat" size={18} />}>
        <Segmented
          ariaLabel="Default companion style"
          value={settings.companionStyle}
          onChange={(v) => updateSettings({ companionStyle: v })}
          options={COMPANION_STYLES.map((s) => ({ value: s, label: styleLabel(s) }))}
        />
      </Panel>

      <Panel title="AI backend (optional)" subtitle="Richer replies via a server-side LLM" icon={<Icon name="sparkles" size={18} />}>
        <Toggle
          label="Allow AI backend replies"
          description="When on, the companion may send a small amount of text (the predicted label, confidence, your chosen tone, and whatever you type) to the local FastAPI backend. Video and images are never sent."
          checked={settings.allowBackendAI}
          onChange={(v) => updateSettings({ allowBackendAI: v })}
        />
        {settings.allowBackendAI && (
          <div className="mt-3 rounded-xl border border-white/10 bg-white/[0.03] p-3 text-sm">
            {probing ? (
              <span className="text-slate-400">Checking backend…</span>
            ) : !health ? (
              <span className="text-amber-200">
                Backend not reachable. The local companion will be used instead.
                Start the FastAPI server (see README) to enable AI replies.
              </span>
            ) : health.llmConfigured ? (
              <span className="text-emerald-300">
                Connected to “{health.provider}”. AI replies are active.
              </span>
            ) : (
              <span className="text-amber-200">
                Backend is running but has no API key configured. It will return
                local-style replies until a key is set in the backend’s .env.
              </span>
            )}
          </div>
        )}
      </Panel>

      <Panel title="Privacy & data" subtitle="You are in control" icon={<Icon name="shield" size={18} />}>
        <Toggle
          label="Save this session to my browser"
          description="Off by default. When on, your settings, session samples, and chat are stored in this browser’s localStorage (never sent anywhere)."
          checked={settings.persistLocally}
          onChange={(v) => updateSettings({ persistLocally: v })}
        />
        <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
          <p className="text-xs text-slate-500">
            Clear everything stored by EmoSense on this device.
          </p>
          <button className="btn-danger" onClick={clearAllData}>
            <Icon name="trash" size={16} /> Clear all data
          </button>
        </div>
      </Panel>

      <Disclaimer>
        EmoSense analyzes facial <strong>expressions</strong>, not feelings, and
        makes no medical or psychological claims. All camera processing stays on
        your device; the optional AI backend only ever receives short text you
        have consented to send.
      </Disclaimer>
    </div>
  );
}

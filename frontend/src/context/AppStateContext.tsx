import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import {
  DEFAULT_SETTINGS,
  EMPTY_FEEDBACK,
  type ChatMessage,
  type EmotionLabel,
  type EmotionPrediction,
  type FeedbackStats,
  type SessionSample,
  type Settings,
} from '../types/emotion';
import type { StabilizerDiagnostics } from '../lib/stabilizer';

const STORAGE_KEY = 'emosense.v1';
const ONBOARDED_KEY = 'emosense.onboarded.v1';
const MAX_SAMPLES = 1800; // ~30 min at 1 sample/sec

export type FeedbackKind = 'correct' | 'incorrect' | 'uncertain';

interface AppState {
  settings: Settings;
  updateSettings: (patch: Partial<Settings>) => void;
  resetSettings: () => void;

  samples: SessionSample[];
  lastPrediction: EmotionPrediction | null;
  recordSample: (prediction: EmotionPrediction) => void;
  addCorrection: (label: EmotionLabel) => void;
  resetSession: () => void;
  clearAllData: () => void;

  feedback: FeedbackStats;
  recordFeedback: (kind: FeedbackKind, correctedLabel?: EmotionLabel) => void;

  /** Live inference diagnostics from the most recent camera session. */
  liveDiagnostics: StabilizerDiagnostics | null;
  setLiveDiagnostics: (d: StabilizerDiagnostics | null) => void;

  chat: ChatMessage[];
  addChatMessage: (message: ChatMessage) => void;
  clearChat: () => void;

  // First-run onboarding (remembered independently of session persistence).
  onboardingOpen: boolean;
  openOnboarding: () => void;
  completeOnboarding: () => void;
}

const AppStateContext = createContext<AppState | null>(null);

interface PersistedShape {
  settings?: Partial<Settings>;
  samples?: SessionSample[];
  chat?: ChatMessage[];
  feedback?: FeedbackStats;
}

function loadPersisted(): PersistedShape | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as PersistedShape) : null;
  } catch {
    return null;
  }
}

function hasOnboarded(): boolean {
  try {
    return localStorage.getItem(ONBOARDED_KEY) === '1';
  } catch {
    return false;
  }
}

export function AppStateProvider({ children }: { children: ReactNode }) {
  const persisted = useRef<PersistedShape | null>(loadPersisted()).current;
  const persistOn = Boolean(persisted?.settings?.persistLocally);

  const [settings, setSettings] = useState<Settings>({
    ...DEFAULT_SETTINGS,
    ...(persisted?.settings ?? {}),
  });
  const [samples, setSamples] = useState<SessionSample[]>(
    persistOn ? persisted?.samples ?? [] : []
  );
  const [chat, setChat] = useState<ChatMessage[]>(persistOn ? persisted?.chat ?? [] : []);
  const [feedback, setFeedback] = useState<FeedbackStats>(
    persistOn ? persisted?.feedback ?? EMPTY_FEEDBACK : EMPTY_FEEDBACK
  );
  const [lastPrediction, setLastPrediction] = useState<EmotionPrediction | null>(null);
  const [onboardingOpen, setOnboardingOpen] = useState<boolean>(() => !hasOnboarded());
  const [liveDiagnostics, setLiveDiagnostics] = useState<StabilizerDiagnostics | null>(null);

  const updateSettings = useCallback((patch: Partial<Settings>) => {
    setSettings((prev) => ({ ...prev, ...patch }));
  }, []);

  const resetSettings = useCallback(() => setSettings(DEFAULT_SETTINGS), []);

  const recordSample = useCallback((prediction: EmotionPrediction) => {
    setLastPrediction(prediction);
    setSamples((prev) => {
      const next = [
        ...prev,
        {
          label: prediction.label,
          confidence: prediction.confidence,
          uncertain: prediction.uncertain,
          at: prediction.timestamp,
        },
      ];
      return next.length > MAX_SAMPLES ? next.slice(next.length - MAX_SAMPLES) : next;
    });
  }, []);

  const addCorrection = useCallback((label: EmotionLabel) => {
    setSamples((prev) => [
      ...prev,
      { label, confidence: 1, uncertain: false, at: Date.now() },
    ]);
  }, []);

  const recordFeedback = useCallback(
    (kind: FeedbackKind, correctedLabel?: EmotionLabel) => {
      setFeedback((prev) => {
        const corrections = { ...prev.corrections };
        if (correctedLabel) {
          corrections[correctedLabel] = (corrections[correctedLabel] ?? 0) + 1;
        }
        return { ...prev, [kind]: prev[kind] + 1, corrections };
      });
      if (correctedLabel) addCorrection(correctedLabel);
    },
    [addCorrection]
  );

  const resetSession = useCallback(() => {
    setSamples([]);
    setChat([]);
    setFeedback(EMPTY_FEEDBACK);
    setLastPrediction(null);
  }, []);

  const clearAllData = useCallback(() => {
    setSamples([]);
    setChat([]);
    setFeedback(EMPTY_FEEDBACK);
    setLastPrediction(null);
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      /* ignore */
    }
  }, []);

  const addChatMessage = useCallback((message: ChatMessage) => {
    setChat((prev) => [...prev, message]);
  }, []);

  const clearChat = useCallback(() => setChat([]), []);

  const openOnboarding = useCallback(() => setOnboardingOpen(true), []);
  const completeOnboarding = useCallback(() => {
    setOnboardingOpen(false);
    try {
      localStorage.setItem(ONBOARDED_KEY, '1');
    } catch {
      /* ignore */
    }
  }, []);

  // Persist the session only when the user has opted in; toggling off wipes it.
  useEffect(() => {
    try {
      if (settings.persistLocally) {
        localStorage.setItem(
          STORAGE_KEY,
          JSON.stringify({ settings, samples, chat, feedback } satisfies PersistedShape)
        );
      } else {
        localStorage.removeItem(STORAGE_KEY);
      }
    } catch {
      /* storage unavailable — fail silently */
    }
  }, [settings, samples, chat, feedback]);

  const value = useMemo<AppState>(
    () => ({
      settings,
      updateSettings,
      resetSettings,
      samples,
      lastPrediction,
      recordSample,
      addCorrection,
      resetSession,
      clearAllData,
      feedback,
      recordFeedback,
      liveDiagnostics,
      setLiveDiagnostics,
      chat,
      addChatMessage,
      clearChat,
      onboardingOpen,
      openOnboarding,
      completeOnboarding,
    }),
    [
      settings,
      updateSettings,
      resetSettings,
      samples,
      lastPrediction,
      recordSample,
      addCorrection,
      resetSession,
      clearAllData,
      feedback,
      recordFeedback,
      liveDiagnostics,
      chat,
      addChatMessage,
      clearChat,
      onboardingOpen,
      openOnboarding,
      completeOnboarding,
    ]
  );

  return <AppStateContext.Provider value={value}>{children}</AppStateContext.Provider>;
}

export function useAppState(): AppState {
  const ctx = useContext(AppStateContext);
  if (!ctx) throw new Error('useAppState must be used within AppStateProvider');
  return ctx;
}

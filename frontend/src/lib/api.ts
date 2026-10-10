import type {
  CompanionReply,
  CompanionStyle,
  EmotionLabel,
} from '../types/emotion';

// Client for the OPTIONAL FastAPI backend. The backend exists only to proxy an
// LLM provider using a server-side key. The browser never sees the key.
//
// Privacy: we only ever send small text fields (a predicted label, a
// confidence number, the chosen style, and whatever the user explicitly typed
// or self-reported). We never send images, video frames, or landmarks.

export interface BackendHealth {
  ok: boolean;
  llmConfigured: boolean;
  provider: string | null;
}

export interface ChatRequest {
  emotion: EmotionLabel;
  confidence: number;
  uncertain: boolean;
  style: CompanionStyle;
  userMessage?: string;
  selfReportedMood?: EmotionLabel;
}

const BASE = '/api';

/** Probes the backend. Returns null if it is unreachable (expected offline). */
export async function fetchBackendHealth(
  signal?: AbortSignal
): Promise<BackendHealth | null> {
  try {
    const res = await fetch(`${BASE}/health`, { signal });
    if (!res.ok) return null;
    return (await res.json()) as BackendHealth;
  } catch {
    return null;
  }
}

/** Requests a companion reply from the backend. Throws on failure. */
export async function chatWithBackend(
  req: ChatRequest,
  signal?: AbortSignal
): Promise<CompanionReply> {
  const res = await fetch(`${BASE}/chat`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(req),
    signal,
  });
  if (!res.ok) {
    throw new Error(`Backend chat failed with status ${res.status}`);
  }
  const data = (await res.json()) as {
    text: string;
    source?: 'local' | 'llm';
    provider?: string;
    activity?: CompanionReply['activity'];
  };
  return {
    text: data.text,
    activity: data.activity,
    source: data.source ?? 'llm',
    provider: data.provider,
  };
}

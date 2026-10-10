import { useCallback, useEffect, useRef, useState } from 'react';
import { useAppState } from '../context/AppStateContext';
import { localCompanionReply } from '../lib/companion';
import {
  chatWithBackend,
  fetchBackendHealth,
  type BackendHealth,
} from '../lib/api';
import type { CompanionReply, EmotionLabel } from '../types/emotion';

function uid(): string {
  return typeof crypto !== 'undefined' && 'randomUUID' in crypto
    ? crypto.randomUUID()
    : `id-${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

export interface SendInput {
  userText?: string;
  selfReportedMood?: EmotionLabel;
}

export function useCompanion() {
  const { settings, chat, addChatMessage, clearChat, lastPrediction } = useAppState();
  const [health, setHealth] = useState<BackendHealth | null>(null);
  const [sending, setSending] = useState(false);
  const variantRef = useRef(0);

  // Probe the optional backend only when the user has opted into backend AI.
  useEffect(() => {
    if (!settings.allowBackendAI) {
      setHealth(null);
      return;
    }
    const ac = new AbortController();
    void fetchBackendHealth(ac.signal).then(setHealth);
    return () => ac.abort();
  }, [settings.allowBackendAI]);

  const backendActive = Boolean(
    settings.allowBackendAI && health?.ok && health.llmConfigured
  );

  const send = useCallback(
    async (input: SendInput) => {
      const now = Date.now();
      const userText = input.userText?.trim();
      if (userText) {
        addChatMessage({ id: uid(), role: 'user', text: userText, at: now });
      } else if (input.selfReportedMood) {
        addChatMessage({
          id: uid(),
          role: 'user',
          text: `I'm feeling ${input.selfReportedMood}.`,
          at: now,
        });
      }

      const emotion = lastPrediction?.label ?? 'neutral';
      const uncertain = lastPrediction?.uncertain ?? true;
      const confidence = lastPrediction?.confidence ?? 0;
      const variant = variantRef.current++;
      const style = settings.companionStyle;

      const localReply = () =>
        localCompanionReply({
          emotion,
          uncertain,
          confidence,
          style,
          userText,
          selfReportedMood: input.selfReportedMood,
          variant,
        });

      let reply: CompanionReply;
      if (backendActive) {
        setSending(true);
        try {
          reply = await chatWithBackend({
            emotion,
            confidence,
            uncertain,
            style,
            userMessage: userText,
            selfReportedMood: input.selfReportedMood,
          });
        } catch {
          reply = localReply(); // graceful fallback if the backend errors
        } finally {
          setSending(false);
        }
      } else {
        reply = localReply();
      }

      addChatMessage({
        id: uid(),
        role: 'companion',
        text: reply.text,
        source: reply.source,
        activity: reply.activity,
        at: Date.now(),
      });
    },
    [addChatMessage, backendActive, lastPrediction, settings.companionStyle]
  );

  return { chat, send, sending, health, backendActive, clearChat };
}

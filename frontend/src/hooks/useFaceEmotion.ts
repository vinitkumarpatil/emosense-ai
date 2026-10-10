import { useEffect, useRef, useState } from 'react';
import { analyzeFrame, type FaceResult, type FaceModelStatus } from '../lib/faceModel';
import { PredictionStabilizer, type StabilizerDiagnostics } from '../lib/stabilizer';
import type { EmotionPrediction } from '../types/emotion';

interface Options {
  videoRef: React.RefObject<HTMLVideoElement>;
  active: boolean;
  modelStatus: FaceModelStatus;
  fps: number;
  smoothingAlpha: number;
  confidenceThreshold: number;
  minMargin: number;
  stabilityFrames: number;
  /** Called at ~1 Hz with the current prediction, for the session timeline. */
  onSample?: (prediction: EmotionPrediction) => void;
}

const EMPTY_DIAG: StabilizerDiagnostics = {
  framesAnalyzed: 0,
  lowConfidenceFrames: 0,
  switches: 0,
  avgLatencyMs: 0,
  lastLatencyMs: 0,
  lowConfidenceRate: 0,
};

export interface UseFaceEmotion {
  prediction: EmotionPrediction | null;
  faceResults: FaceResult[];
  /** True while a frame is actively being analyzed by the model. */
  analyzing: boolean;
  diagnostics: StabilizerDiagnostics;
}

export function useFaceEmotion(opts: Options): UseFaceEmotion {
  const {
    videoRef,
    active,
    modelStatus,
    fps,
    smoothingAlpha,
    confidenceThreshold,
    minMargin,
    stabilityFrames,
  } = opts;

  const [prediction, setPrediction] = useState<EmotionPrediction | null>(null);
  const [faceResults, setFaceResults] = useState<FaceResult[]>([]);
  const [analyzing, setAnalyzing] = useState(false);
  const [diagnostics, setDiagnostics] = useState<StabilizerDiagnostics>(EMPTY_DIAG);

  const stabilizerRef = useRef(
    new PredictionStabilizer({
      threshold: confidenceThreshold,
      minMargin,
      stabilityFrames,
      alpha: smoothingAlpha,
    })
  );
  const onSampleRef = useRef(opts.onSample);
  const lastSampleAt = useRef(0);

  useEffect(() => {
    onSampleRef.current = opts.onSample;
  }, [opts.onSample]);

  // Keep stabilizer params fresh without tearing down the loop.
  useEffect(() => {
    stabilizerRef.current.setParams({
      threshold: confidenceThreshold,
      minMargin,
      stabilityFrames,
      alpha: smoothingAlpha,
    });
  }, [confidenceThreshold, minMargin, stabilityFrames, smoothingAlpha]);

  useEffect(() => {
    const stabilizer = stabilizerRef.current;
    if (!active || modelStatus !== 'ready') {
      setPrediction(null);
      setFaceResults([]);
      setDiagnostics(EMPTY_DIAG);
      stabilizer.reset();
      stabilizer.resetDiagnostics();
      return;
    }

    let cancelled = false;
    let timer: ReturnType<typeof setTimeout> | null = null;
    const frameInterval = Math.max(80, Math.round(1000 / Math.max(1, fps)));

    const tick = async () => {
      if (cancelled) return;
      const video = videoRef.current;

      // Skip work when the tab is hidden (saves CPU/battery) or video not ready.
      if (document.hidden || !video || video.readyState < 2 || video.videoWidth === 0) {
        timer = setTimeout(tick, frameInterval);
        return;
      }

      setAnalyzing(true);
      try {
        const { faceCount, scores, results, latencyMs } = await analyzeFrame(video);
        if (cancelled) return;
        const now = Date.now();
        const pred = scores
          ? stabilizer.push(scores, faceCount, latencyMs, now)
          : stabilizer.pushNoFace(now);
        setPrediction(pred);
        setFaceResults(results);
        if (now - lastSampleAt.current >= 1000) {
          lastSampleAt.current = now;
          onSampleRef.current?.(pred);
          setDiagnostics(stabilizer.getDiagnostics());
        }
      } catch {
        // A transient inference error should not kill the loop.
      } finally {
        if (!cancelled) setAnalyzing(false);
      }
      // Schedule the next frame only after this one finishes — no overlap, so a
      // stale frame can never arrive after a newer one.
      timer = setTimeout(tick, frameInterval);
    };

    timer = setTimeout(tick, frameInterval);
    return () => {
      cancelled = true;
      if (timer) clearTimeout(timer);
    };
  }, [active, modelStatus, fps, videoRef]);

  return { prediction, faceResults, analyzing, diagnostics };
}

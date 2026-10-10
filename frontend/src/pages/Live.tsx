import { useEffect } from 'react';
import { useAppState } from '../context/AppStateContext';
import { useCamera } from '../hooks/useCamera';
import { useFaceModels } from '../hooks/useFaceModels';
import { useFaceEmotion } from '../hooks/useFaceEmotion';
import { CameraView } from '../components/camera/CameraView';
import { FeedbackControl } from '../components/camera/FeedbackControl';
import { EmotionStream } from '../components/emoji/EmotionStream';
import { ExpressionBars } from '../components/emoji/ExpressionBars';
import { PageHeader } from '../components/layout/PageHeader';
import { Icon } from '../components/ui/Icon';

export default function Live() {
  const { settings, recordSample, recordFeedback, setLiveDiagnostics } = useAppState();
  const camera = useCamera();
  const { status: modelStatus, error: modelError, retry } = useFaceModels(true);
  const active = camera.status === 'active';

  const { prediction, faceResults, analyzing, diagnostics } = useFaceEmotion({
    videoRef: camera.videoRef,
    active,
    modelStatus,
    fps: settings.fps,
    smoothingAlpha: settings.smoothingAlpha,
    confidenceThreshold: settings.confidenceThreshold,
    minMargin: settings.minMargin,
    stabilityFrames: settings.stabilityFrames,
    onSample: recordSample,
  });

  // Surface live diagnostics to the shared store for the Insights page.
  useEffect(() => {
    if (active) setLiveDiagnostics(diagnostics);
  }, [active, diagnostics, setLiveDiagnostics]);

  return (
    <div className="space-y-5">
      <PageHeader
        eyebrow="Live"
        title="Live Emotion"
        description="On-device, frame-by-frame facial-expression analysis. Nothing is recorded or uploaded."
      />

      {/* ~50/50 split: camera on the left, live expression stream on the right. */}
      <div className="grid items-stretch gap-5 lg:grid-cols-2">
        <div className="glass flex flex-col p-3 sm:p-4">
          <CameraView
            videoRef={camera.videoRef}
            status={camera.status}
            errorMessage={camera.errorMessage}
            onStart={camera.start}
            onStop={camera.stop}
            faceResults={faceResults}
            mirror={settings.mirror}
            showOverlay={settings.showOverlay}
            analyzing={analyzing}
            prediction={prediction}
            modelStatus={modelStatus}
            modelError={modelError}
            onRetryModel={retry}
          />
          {active && diagnostics.lastLatencyMs > 0 && (
            <p className="mt-2 text-center text-[11px] text-slate-500">
              {Math.round(diagnostics.lastLatencyMs)} ms / frame · {settings.fps} fps target
            </p>
          )}
        </div>

        <div className="glass flex flex-col p-5">
          <div className="mb-1 flex items-center gap-2">
            <Icon name="sparkles" size={18} className="text-accent-violet" />
            <h2 className="text-base font-semibold text-white">Live expression stream</h2>
          </div>
          <div className="flex-1">
            <EmotionStream prediction={active ? prediction : null} active={active} />
          </div>
          <div className="mt-4 border-t border-white/10 pt-4">
            <FeedbackControl onFeedback={recordFeedback} />
          </div>
        </div>
      </div>

      <details className="glass group px-5 py-4">
        <summary className="flex cursor-pointer items-center justify-between text-sm font-medium text-slate-200 marker:content-none">
          <span className="flex items-center gap-2">
            <Icon name="chart" size={16} className="text-slate-400" />
            Confidence breakdown (all classes)
          </span>
          <span className="text-xs text-slate-500 group-open:hidden">Show</span>
          <span className="hidden text-xs text-slate-500 group-open:inline">Hide</span>
        </summary>
        <div className="mt-4">
          <ExpressionBars
            scores={active ? prediction?.scores ?? null : null}
            highlight={prediction && !prediction.uncertain ? prediction.label : undefined}
          />
          <p className="mt-3 text-xs text-slate-500">
            These are facial-<strong>expression</strong> predictions, not a measure of your
            inner feelings. A clear expression needs both high confidence and a clear gap
            over the next-likely class — otherwise it shows as “low confidence”.
          </p>
        </div>
      </details>
    </div>
  );
}

import { useEffect, useRef } from 'react';
import clsx from 'clsx';
import { faceapi, type FaceResult, type FaceModelStatus } from '../../lib/faceModel';
import type { CameraStatus } from '../../hooks/useCamera';
import type { EmotionPrediction } from '../../types/emotion';
import { Icon } from '../ui/Icon';

interface Props {
  videoRef: React.RefObject<HTMLVideoElement>;
  status: CameraStatus;
  errorMessage: string | null;
  onStart: () => void;
  onStop: () => void;
  faceResults: FaceResult[];
  mirror: boolean;
  showOverlay: boolean;
  analyzing: boolean;
  prediction: EmotionPrediction | null;
  modelStatus: FaceModelStatus;
  modelError: string | null;
  onRetryModel: () => void;
}

export function CameraView(props: Props) {
  const {
    videoRef,
    status,
    errorMessage,
    onStart,
    onStop,
    faceResults,
    mirror,
    showOverlay,
    analyzing,
    prediction,
    modelStatus,
    modelError,
    onRetryModel,
  } = props;

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const active = status === 'active';

  // Draw detector boxes + landmarks onto the overlay canvas each time the
  // face results update. Mirroring is handled by matching the CSS transform.
  useEffect(() => {
    const canvas = canvasRef.current;
    const video = videoRef.current;
    if (!canvas || !video) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    if (!active || !showOverlay || video.clientWidth === 0) {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      return;
    }
    const displaySize = { width: video.clientWidth, height: video.clientHeight };
    faceapi.matchDimensions(canvas, displaySize);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    if (faceResults.length > 0) {
      const resized = faceapi.resizeResults(faceResults, displaySize);
      faceapi.draw.drawDetections(canvas, resized);
      faceapi.draw.drawFaceLandmarks(canvas, resized);
    }
  }, [faceResults, active, showOverlay, mirror, videoRef]);

  return (
    <div className="space-y-3">
      <div className="relative aspect-[4/3] w-full overflow-hidden rounded-2xl border border-white/10 bg-navy-950">
        <video
          ref={videoRef}
          playsInline
          muted
          className={clsx(
            'h-full w-full object-cover transition-opacity',
            active ? 'opacity-100' : 'opacity-0',
            mirror && '-scale-x-100'
          )}
        />
        <canvas
          ref={canvasRef}
          className={clsx(
            'pointer-events-none absolute inset-0 h-full w-full',
            mirror && '-scale-x-100',
            !active && 'hidden'
          )}
        />

        {/* Live status chips */}
        {active && (
          <div className="absolute left-3 top-3 flex flex-wrap gap-2">
            <span className="pill bg-navy-900/70">
              <span
                className={clsx(
                  'h-2 w-2 rounded-full',
                  analyzing ? 'bg-accent-cyan' : 'bg-slate-500'
                )}
              />
              {analyzing ? 'Analyzing' : 'Idle'}
            </span>
            <FaceChip prediction={prediction} />
          </div>
        )}

        {/* Non-active overlays (idle / requesting / errors / model states) */}
        {!active && (
          <div className="absolute inset-0 grid place-items-center p-6">
            <CameraOverlay
              status={status}
              errorMessage={errorMessage}
              modelStatus={modelStatus}
              modelError={modelError}
              onStart={onStart}
              onRetryModel={onRetryModel}
            />
          </div>
        )}
      </div>

      <div className="flex items-center justify-between gap-3">
        <p className="text-xs text-slate-500">
          Video is processed on your device. Nothing is uploaded or recorded.
        </p>
        {active && (
          <button className="btn-danger" onClick={onStop}>
            <Icon name="stop" size={16} /> Stop camera
          </button>
        )}
      </div>
    </div>
  );
}

function FaceChip({ prediction }: { prediction: EmotionPrediction | null }) {
  if (!prediction) return null;
  if (prediction.faceCount === 0)
    return <span className="pill bg-navy-900/70">No face detected</span>;
  if (prediction.faceCount > 1)
    return (
      <span className="pill bg-amber-400/15 text-amber-100">
        {prediction.faceCount} faces — using the largest
      </span>
    );
  return <span className="pill bg-navy-900/70">1 face</span>;
}

function CameraOverlay({
  status,
  errorMessage,
  modelStatus,
  modelError,
  onStart,
  onRetryModel,
}: {
  status: CameraStatus;
  errorMessage: string | null;
  modelStatus: FaceModelStatus;
  modelError: string | null;
  onStart: () => void;
  onRetryModel: () => void;
}) {
  if (modelStatus === 'loading') {
    return <Centered icon="sparkles" title="Loading emotion models…" body="One-time on-device model load." spin />;
  }
  if (modelStatus === 'error') {
    return (
      <Centered
        icon="alert"
        title="Models failed to load"
        body={modelError ?? 'Model files are missing. Run `npm run copy-models`.'}
        action={{ label: 'Retry', onClick: onRetryModel }}
        tone="error"
      />
    );
  }
  if (status === 'requesting') {
    return <Centered icon="camera" title="Requesting camera permission…" body="Please allow access in the browser prompt." spin />;
  }
  if (status === 'denied' || status === 'notfound' || status === 'unsupported' || status === 'error') {
    return (
      <Centered
        icon="camera-off"
        title="Camera unavailable"
        body={errorMessage ?? 'The camera could not be started.'}
        action={{ label: 'Try again', onClick: onStart }}
        tone="error"
      />
    );
  }
  return (
    <Centered
      icon="camera"
      title="Camera is off"
      body="Click start and allow access. Your webcam feed is analyzed locally and is never saved or uploaded."
      action={{ label: 'Start camera', onClick: onStart, primary: true }}
    />
  );
}

function Centered({
  icon,
  title,
  body,
  action,
  tone,
  spin,
}: {
  icon: Parameters<typeof Icon>[0]['name'];
  title: string;
  body: string;
  action?: { label: string; onClick: () => void; primary?: boolean };
  tone?: 'error';
  spin?: boolean;
}) {
  return (
    <div className="max-w-xs text-center">
      <span
        className={clsx(
          'mx-auto mb-3 grid h-14 w-14 place-items-center rounded-2xl',
          tone === 'error' ? 'bg-rose-500/15 text-rose-200' : 'bg-white/5 text-accent-violet'
        )}
      >
        <Icon name={icon} size={26} className={spin ? 'animate-spin' : ''} />
      </span>
      <h3 className="text-base font-semibold text-white">{title}</h3>
      <p className="mt-1 text-sm text-slate-400">{body}</p>
      {action && (
        <button
          className={clsx('mt-4', action.primary ? 'btn-primary' : 'btn-ghost')}
          onClick={action.onClick}
        >
          {action.label}
        </button>
      )}
    </div>
  );
}

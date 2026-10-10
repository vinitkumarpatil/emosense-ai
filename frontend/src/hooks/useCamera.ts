import { useCallback, useEffect, useRef, useState } from 'react';

export type CameraStatus =
  | 'idle'
  | 'requesting'
  | 'active'
  | 'denied'
  | 'notfound'
  | 'unsupported'
  | 'error';

export interface UseCamera {
  videoRef: React.RefObject<HTMLVideoElement>;
  status: CameraStatus;
  errorMessage: string | null;
  start: () => Promise<void>;
  stop: () => void;
}

// Human-friendly messages per failure mode. We never auto-start the camera —
// start() runs only in response to an explicit user click.
const MESSAGES: Record<Exclude<CameraStatus, 'idle' | 'requesting' | 'active'>, string> = {
  denied:
    'Camera permission was blocked. Allow camera access for this site in your browser, then try again.',
  notfound: 'No camera was found. Please connect a webcam and try again.',
  unsupported:
    'This browser does not expose camera access (getUserMedia). Try a recent Chrome, Edge, or Firefox over HTTPS or localhost.',
  error: 'The camera could not be started. Close other apps using the camera and try again.',
};

export function useCamera(): UseCamera {
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const [status, setStatus] = useState<CameraStatus>('idle');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const stop = useCallback(() => {
    const stream = streamRef.current;
    if (stream) {
      stream.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    setStatus('idle');
    setErrorMessage(null);
  }, []);

  const start = useCallback(async () => {
    if (!navigator.mediaDevices?.getUserMedia) {
      setStatus('unsupported');
      setErrorMessage(MESSAGES.unsupported);
      return;
    }
    setStatus('requesting');
    setErrorMessage(null);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'user', width: { ideal: 640 }, height: { ideal: 480 } },
        audio: false,
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play().catch(() => undefined);
      }
      setStatus('active');
    } catch (err) {
      const name = err instanceof DOMException ? err.name : '';
      if (name === 'NotAllowedError' || name === 'SecurityError') {
        setStatus('denied');
        setErrorMessage(MESSAGES.denied);
      } else if (name === 'NotFoundError' || name === 'DevicesNotFoundError') {
        setStatus('notfound');
        setErrorMessage(MESSAGES.notfound);
      } else {
        setStatus('error');
        setErrorMessage(MESSAGES.error);
      }
    }
  }, []);

  // Always release the camera when the component using this hook unmounts.
  useEffect(() => () => stop(), [stop]);

  return { videoRef, status, errorMessage, start, stop };
}

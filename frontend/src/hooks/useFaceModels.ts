import { useCallback, useEffect, useState } from 'react';
import {
  getModelStatus,
  loadFaceModels,
  type FaceModelStatus,
} from '../lib/faceModel';

export interface UseFaceModels {
  status: FaceModelStatus;
  error: string | null;
  retry: () => Promise<void>;
}

/** Loads the on-device face/expression models once and tracks their status. */
export function useFaceModels(autoLoad = true): UseFaceModels {
  const [status, setStatus] = useState<FaceModelStatus>(getModelStatus().status);
  const [error, setError] = useState<string | null>(getModelStatus().error);

  const load = useCallback(async () => {
    setStatus('loading');
    setError(null);
    try {
      await loadFaceModels();
      setStatus('ready');
    } catch (e) {
      setStatus('error');
      setError(e instanceof Error ? e.message : String(e));
    }
  }, []);

  useEffect(() => {
    if (autoLoad && getModelStatus().status === 'idle') {
      void load();
    } else {
      setStatus(getModelStatus().status);
    }
  }, [autoLoad, load]);

  return { status, error, retry: load };
}

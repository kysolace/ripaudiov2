import { useCallback, useEffect, useRef, useState } from 'react';
import type { Progress, RipRequest, RipResult } from '../../shared/types';
import { api } from '../lib/api';

export type RipState =
  | { kind: 'idle' }
  | { kind: 'busy'; progress: Progress }
  | { kind: 'done'; path: string }
  | { kind: 'cancelled' };

export interface Failure {
  message: string;
  details?: string;
}

export function useRip() {
  const [state, setState] = useState<RipState>({ kind: 'idle' });
  const [failure, setFailure] = useState<Failure | null>(null);
  const running = useRef(false);

  useEffect(
    () => api.onProgress((progress) => running.current && setState({ kind: 'busy', progress })),
    [],
  );

  const start = useCallback(async (request: RipRequest) => {
    if (running.current) return;
    running.current = true;
    // Optimistic: show activity before the main process answers.
    setState({ kind: 'busy', progress: { phase: 'preparing', percent: null } });
    const result: RipResult = await api
      .rip(request)
      .catch((error: unknown) => ({ status: 'error', message: 'Something went wrong.', details: String(error) }));
    running.current = false;

    if (result.status === 'done') setState({ kind: 'done', path: result.path });
    else if (result.status === 'cancelled') setState({ kind: 'cancelled' });
    else {
      setState({ kind: 'idle' });
      setFailure({ message: result.message, details: result.details });
    }
  }, []);

  const reset = useCallback(() => {
    if (!running.current) setState({ kind: 'idle' });
  }, []);

  return {
    state,
    busy: state.kind === 'busy',
    failure,
    dismissFailure: useCallback(() => setFailure(null), []),
    start,
    cancel: api.cancel,
    reset,
  };
}

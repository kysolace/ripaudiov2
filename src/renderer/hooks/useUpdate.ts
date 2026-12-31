import { useEffect, useState } from 'react';
import type { UpdateStatus } from '../../shared/types';
import { api } from '../lib/api';

export function useUpdate() {
  const [status, setStatus] = useState<UpdateStatus>({ state: 'unsupported' });
  const [version, setVersion] = useState('');

  useEffect(() => {
    const unsubscribe = api.update.onChange(setStatus);
    void api.update.get().then(setStatus);
    void api.getVersion().then(setVersion);
    return unsubscribe;
  }, []);

  const installing = status.state === 'downloading' || status.state === 'installing';
  /** A newer version exists and is not installed yet. */
  const pending = installing || status.state === 'available' || (status.state === 'error' && !!status.version);

  return { status, version, installing, pending, check: api.update.check };
}

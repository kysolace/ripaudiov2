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
  /** A newer version has been found and can be downloaded. */
  const available = status.state === 'available';

  return { status, version, installing, available, run: api.update.run };
}

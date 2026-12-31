import { useEffect, useState } from 'react';
import type { UpdateStatus } from '../../shared/types';
import { api } from '../lib/api';

export function useUpdate() {
  const [status, setStatus] = useState<UpdateStatus>({ state: 'unsupported' });

  useEffect(() => {
    const unsubscribe = api.update.onChange(setStatus);
    void api.update.get().then(setStatus);
    return unsubscribe;
  }, []);

  return { status, check: api.update.check, install: api.update.install };
}

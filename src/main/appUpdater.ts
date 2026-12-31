import { app } from 'electron';
import { autoUpdater } from 'electron-updater';
import type { UpdateStatus } from '../shared/types';

export function createAppUpdater(onChange: (status: UpdateStatus) => void) {
  let status: UpdateStatus = { state: app.isPackaged ? 'idle' : 'unsupported' };
  const set = (next: UpdateStatus) => {
    status = next;
    onChange(next);
  };

  autoUpdater.autoDownload = false;
  autoUpdater.on('checking-for-update', () => set({ state: 'checking' }));
  autoUpdater.on('update-not-available', () => set({ state: 'current' }));
  autoUpdater.on('update-available', () => set({ state: 'available' }));
  autoUpdater.on('download-progress', ({ percent }) => set({ state: 'downloading', percent }));
  autoUpdater.on('update-downloaded', () => autoUpdater.quitAndInstall(true, true));
  autoUpdater.on('error', (error) => set({ state: 'idle', error: error.message }));

  // Errors are reported through the 'error' event above.
  const check = () => {
    if (status.state === 'idle' || status.state === 'current') {
      void autoUpdater.checkForUpdates().catch(() => undefined);
    }
  };
  const install = () => {
    if (status.state !== 'available') return;
    set({ state: 'downloading', percent: 0 });
    void autoUpdater.downloadUpdate().catch(() => undefined);
  };

  return { check, install, get: () => status };
}

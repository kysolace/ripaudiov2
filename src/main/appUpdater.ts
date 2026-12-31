import type { AppUpdater } from 'electron-updater';
import type { UpdateStatus } from '../shared/types';

interface Options {
  enabled: boolean;
  /** True while a rip is running; updating waits for it to finish. */
  isBusy(): boolean;
  onChange(status: UpdateStatus): void;
  /** Time the "restarting" message stays visible before the app closes. */
  restartDelayMs?: number;
}

/** Checks for a new version and installs it without asking. */
export function createAppUpdater(autoUpdater: AppUpdater, options: Options) {
  const { enabled, isBusy, onChange, restartDelayMs = 1500 } = options;
  let status: UpdateStatus = { state: enabled ? 'current' : 'unsupported' };
  const set = (next: UpdateStatus) => {
    status = next;
    onChange(next);
  };
  const fail = (error: Error & { code?: string }) => {
    // A repository without any release yet has nothing newer to offer.
    if (error.code === 'ERR_UPDATER_NO_PUBLISHED_VERSIONS') return set({ state: 'current' });
    set({ state: 'error', version: status.version, error: error.message });
  };

  /** Starts the download if one is waiting and nothing else is running. */
  const resume = () => {
    if (status.state !== 'available' || isBusy()) return;
    set({ state: 'downloading', version: status.version, percent: 0 });
    void autoUpdater.downloadUpdate().catch(() => undefined); // reported by the 'error' event
  };

  autoUpdater.autoDownload = false;
  autoUpdater.on('update-not-available', () => set({ state: 'current' }));
  autoUpdater.on('update-available', ({ version }) => {
    set({ state: 'available', version });
    resume();
  });
  autoUpdater.on('download-progress', ({ percent }) => set({ state: 'downloading', version: status.version, percent }));
  autoUpdater.on('update-downloaded', () => {
    set({ state: 'installing', version: status.version });
    setTimeout(() => autoUpdater.quitAndInstall(true, true), restartDelayMs);
  });
  autoUpdater.on('error', fail);

  const check = () => {
    if (status.state !== 'current' && status.state !== 'error') return;
    set({ state: 'checking' });
    void autoUpdater.checkForUpdates().catch(() => undefined); // reported by the 'error' event
  };

  return {
    check,
    resume,
    get: () => status,
    installing: () => status.state === 'downloading' || status.state === 'installing',
  };
}

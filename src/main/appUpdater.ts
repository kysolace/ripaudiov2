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

/**
 * Looks for new versions. Nothing is downloaded unless the user asks:
 * the check at launch only records what it finds.
 */
export function createAppUpdater(autoUpdater: AppUpdater, options: Options) {
  const { enabled, isBusy, onChange, restartDelayMs = 1500 } = options;
  let status: UpdateStatus = { state: enabled ? 'idle' : 'unsupported' };
  let checking = false;
  /** True once the user has asked, so results and failures are shown. */
  let requested = false;
  const set = (next: UpdateStatus) => {
    status = next;
    onChange(next);
  };

  const download = () => {
    if (isBusy()) return;
    set({ state: 'downloading', version: status.version, percent: 0 });
    void autoUpdater.downloadUpdate().catch(() => undefined); // reported by the 'error' event
  };

  const lookUp = () => {
    if (checking) return;
    checking = true;
    void autoUpdater.checkForUpdates().catch(() => undefined); // reported by the 'error' event
  };

  autoUpdater.autoDownload = false;
  autoUpdater.on('update-not-available', () => {
    checking = false;
    set({ state: 'current' });
  });
  autoUpdater.on('update-available', ({ version }) => {
    checking = false;
    set({ state: 'available', version });
    if (requested) download();
  });
  autoUpdater.on('download-progress', ({ percent }) => set({ state: 'downloading', version: status.version, percent }));
  autoUpdater.on('update-downloaded', () => {
    set({ state: 'installing', version: status.version });
    setTimeout(() => autoUpdater.quitAndInstall(true, true), restartDelayMs);
  });
  autoUpdater.on('error', (error: Error & { code?: string }) => {
    checking = false;
    // A repository without any release yet has nothing newer to offer.
    if (error.code === 'ERR_UPDATER_NO_PUBLISHED_VERSIONS') return set({ state: 'current' });
    // A failed download leaves the update on offer.
    if (status.version) return set({ state: 'available', version: status.version, error: error.message });
    if (requested) set({ state: 'error', error: error.message });
  });

  return {
    /** The silent check made at launch. */
    checkOnLaunch() {
      if (status.state === 'idle') lookUp();
    },
    /** The button in settings: find an update, then download and install it. */
    update() {
      if (status.state === 'available') return download();
      if (!['idle', 'current', 'error'].includes(status.state)) return;
      requested = true;
      set({ state: 'checking' });
      lookUp();
    },
    get: () => status,
    installing: () => status.state === 'downloading' || status.state === 'installing',
  };
}

import { EventEmitter } from 'node:events';
import type { AppUpdater } from 'electron-updater';
import { describe, expect, it, vi } from 'vitest';
import { createAppUpdater } from '../src/main/appUpdater';

function setup(busy = false) {
  const fake = Object.assign(new EventEmitter(), {
    checkForUpdates: vi.fn(async () => null),
    downloadUpdate: vi.fn(async () => []),
    quitAndInstall: vi.fn(),
  });
  const job = { running: busy };
  const updater = createAppUpdater(fake as unknown as AppUpdater, {
    enabled: true,
    isBusy: () => job.running,
    onChange: () => undefined,
    restartDelayMs: 0,
  });
  updater.check();
  return { fake, updater, job };
}

describe('automatic updates', () => {
  it('downloads, installs and restarts without being asked', async () => {
    const { fake, updater } = setup();
    fake.emit('update-available', { version: '1.0.1' });
    expect(fake.downloadUpdate).toHaveBeenCalledOnce();
    fake.emit('update-downloaded');
    expect(updater.get()).toMatchObject({ state: 'installing', version: '1.0.1' });
    await vi.waitFor(() => expect(fake.quitAndInstall).toHaveBeenCalledWith(true, true));
  });
  it('waits for a running job', () => {
    const { fake, updater, job } = setup(true);
    fake.emit('update-available', { version: '1.0.1' });
    expect(fake.downloadUpdate).not.toHaveBeenCalled();
    job.running = false;
    updater.resume();
    expect(fake.downloadUpdate).toHaveBeenCalledOnce();
  });
  it('reports up to date, including when nothing is published yet', () => {
    const { fake, updater } = setup();
    fake.emit('error', Object.assign(new Error('none'), { code: 'ERR_UPDATER_NO_PUBLISHED_VERSIONS' }));
    expect(updater.get().state).toBe('current');
  });
  it('can retry after a failure', () => {
    const { fake, updater } = setup();
    fake.emit('error', new Error('offline'));
    expect(updater.get().state).toBe('error');
    updater.check();
    expect(fake.checkForUpdates).toHaveBeenCalledTimes(2);
  });
});

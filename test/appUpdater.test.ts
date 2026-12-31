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
  return { fake, updater, job };
}

describe('updates', () => {
  const found = { version: '1.0.1' };

  it('only reports an update found at launch', () => {
    const { fake, updater } = setup();
    updater.checkOnLaunch();
    expect(updater.get().state).toBe('idle'); // silent while checking
    fake.emit('update-available', found);
    expect(updater.get()).toEqual({ state: 'available', version: '1.0.1' });
    expect(fake.downloadUpdate).not.toHaveBeenCalled();
  });
  it('stays silent when the launch check fails', () => {
    const { fake, updater } = setup();
    updater.checkOnLaunch();
    fake.emit('error', new Error('offline'));
    expect(updater.get()).toEqual({ state: 'idle' });
  });
  it('installs and restarts when the user asks', async () => {
    const { fake, updater } = setup();
    updater.checkOnLaunch();
    fake.emit('update-available', found);
    updater.update();
    expect(fake.downloadUpdate).toHaveBeenCalledOnce();
    fake.emit('update-downloaded');
    await vi.waitFor(() => expect(fake.quitAndInstall).toHaveBeenCalledWith(true, true));
  });
  it('downloads straight away after a manual check finds one', () => {
    const { fake, updater } = setup();
    updater.update();
    expect(updater.get().state).toBe('checking');
    fake.emit('update-available', found);
    expect(fake.downloadUpdate).toHaveBeenCalledOnce();
  });
  it('will not interrupt a running job', () => {
    const { fake, updater, job } = setup(true);
    updater.update();
    fake.emit('update-available', found);
    updater.update();
    expect(fake.downloadUpdate).not.toHaveBeenCalled();
    job.running = false;
    updater.update();
    expect(fake.downloadUpdate).toHaveBeenCalledOnce();
  });
  it('keeps the update on offer when the download fails', () => {
    const { fake, updater } = setup();
    updater.update();
    fake.emit('update-available', found);
    fake.emit('error', new Error('connection lost'));
    expect(updater.get()).toMatchObject({ state: 'available', version: '1.0.1' });
  });
  it('reports up to date when nothing is published yet', () => {
    const { fake, updater } = setup();
    updater.update();
    fake.emit('error', Object.assign(new Error('none'), { code: 'ERR_UPDATER_NO_PUBLISHED_VERSIONS' }));
    expect(updater.get().state).toBe('current');
  });
});

import { contextBridge, ipcRenderer, webUtils } from 'electron';
import type { RipApi } from '../shared/types';

function subscribe<T>(channel: string, listener: (payload: T) => void) {
  const handler = (_event: unknown, payload: T) => listener(payload);
  ipcRenderer.on(channel, handler);
  return () => {
    ipcRenderer.removeListener(channel, handler);
  };
}

const api: RipApi = {
  rip: (request) => ipcRenderer.invoke('rip', request),
  cancel: () => ipcRenderer.send('cancel'),
  onProgress: (listener) => subscribe('progress', listener),
  pickFile: () => ipcRenderer.invoke('pick-file'),
  describeFile: (file) => {
    const path = webUtils.getPathForFile(file);
    return path ? { path, name: file.name } : null;
  },
  readClipboard: () => ipcRenderer.invoke('clipboard'),
  reveal: (path) => ipcRenderer.send('reveal', path),
  getVersion: () => ipcRenderer.invoke('version'),
  setTheme: (theme) => ipcRenderer.send('theme', theme),
  update: {
    check: () => ipcRenderer.send('update-check'),
    get: () => ipcRenderer.invoke('update-get'),
    onChange: (listener) => subscribe('update', listener),
  },
  window: {
    minimize: () => ipcRenderer.send('minimize'),
    close: () => ipcRenderer.send('close'),
    setHeight: (height) => ipcRenderer.send('height', height),
  },
};

contextBridge.exposeInMainWorld('ripApi', api);

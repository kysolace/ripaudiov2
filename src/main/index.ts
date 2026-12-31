import { app, BrowserWindow, clipboard, dialog, ipcMain, screen, shell } from 'electron';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import type { Format, MediaFile, RipRequest, RipResult } from '../shared/types';
import { createAppUpdater } from './appUpdater';
import { rip } from './ripper';
import { createToolFinder } from './tools';
import { updateTools } from './toolUpdater';

const WIDTH = 420;
let window: BrowserWindow | null = null;
let job: AbortController | null = null;

const send = (channel: string, payload: unknown) => window?.webContents.send(channel, payload);
const updatedTools = () => path.join(app.getPath('userData'), 'tools');
const bundledTools = () =>
  app.isPackaged ? path.join(process.resourcesPath, 'tools') : path.join(app.getAppPath(), 'tools');
const settingsFile = () => path.join(app.getPath('userData'), 'settings.json');

function lastFolder(): string {
  try {
    const { folder } = JSON.parse(readFileSync(settingsFile(), 'utf8')) as { folder?: string };
    if (folder && existsSync(folder)) return folder;
  } catch {
    // No saved preference yet.
  }
  return path.join(app.getPath('music'), 'ripAudio');
}

async function chooseTarget(name: string, format: Format): Promise<string | null> {
  if (!window) return null;
  const { canceled, filePath } = await dialog.showSaveDialog(window, {
    title: `Save ${format.toUpperCase()} file`,
    defaultPath: path.join(lastFolder(), name),
    filters: [{ name: `${format.toUpperCase()} audio`, extensions: [format] }],
  });
  if (canceled || !filePath) return null;
  try {
    writeFileSync(settingsFile(), JSON.stringify({ folder: path.dirname(filePath) }));
  } catch {
    // Remembering the folder is a convenience only.
  }
  return filePath;
}

function createWindow(): void {
  window = new BrowserWindow({
    width: WIDTH,
    height: 560,
    useContentSize: true,
    frame: false,
    resizable: false,
    maximizable: false,
    fullscreenable: false,
    show: false,
    backgroundColor: '#09090b',
    webPreferences: {
      preload: path.join(__dirname, '../preload/index.js'),
      contextIsolation: true,
      sandbox: true,
    },
  });
  window.once('ready-to-show', () => window?.show());
  window.on('closed', () => (window = null));
  window.webContents.setWindowOpenHandler(() => ({ action: 'deny' }));
  window.webContents.on('will-navigate', (event) => event.preventDefault());
  void window.loadFile(path.join(__dirname, '../renderer/index.html'));
}

function registerIpc(updater: ReturnType<typeof createAppUpdater>): void {
  ipcMain.handle('rip', async (_event, request: RipRequest): Promise<RipResult> => {
    if (job) return { status: 'error', message: 'Another job is already running.' };
    job = new AbortController();
    try {
      return await rip(
        request,
        {
          findTool: createToolFinder([updatedTools(), bundledTools()]),
          chooseTarget,
          onProgress: (progress) => send('progress', progress),
        },
        job.signal,
      );
    } finally {
      job = null;
    }
  });
  ipcMain.on('cancel', () => job?.abort());
  ipcMain.handle('pick-file', async (): Promise<MediaFile | null> => {
    if (!window) return null;
    const { canceled, filePaths } = await dialog.showOpenDialog(window, {
      title: 'Select a video file',
      properties: ['openFile'],
      filters: [
        {
          name: 'Video and audio files',
          extensions: ['mp4', 'mkv', 'mov', 'avi', 'webm', 'm4v', 'wmv', 'flv', 'mpeg', 'mpg', 'ts', 'm2ts', '3gp', 'ogv', 'm4a'],
        },
        { name: 'All files', extensions: ['*'] },
      ],
    });
    const file = filePaths[0];
    return canceled || !file ? null : { path: file, name: path.basename(file) };
  });
  ipcMain.handle('clipboard', () => clipboard.readText());
  ipcMain.on('reveal', (_event, file: string) => {
    if (typeof file === 'string' && existsSync(file)) shell.showItemInFolder(file);
  });
  ipcMain.on('update-check', () => updater.check());
  ipcMain.on('update-install', () => {
    if (!job) updater.install();
  });
  ipcMain.handle('update-get', () => updater.get());
  ipcMain.on('minimize', () => window?.minimize());
  ipcMain.on('close', () => window?.close());
  ipcMain.on('height', (_event, height: number) => {
    if (!window || !Number.isFinite(height)) return;
    const max = screen.getDisplayMatching(window.getBounds()).workAreaSize.height;
    // Windows ignores programmatic resizing of non-resizable windows unless it is briefly allowed.
    window.setResizable(true);
    window.setContentSize(WIDTH, Math.round(Math.min(max, Math.max(200, height))));
    window.setResizable(false);
  });
}

if (!app.requestSingleInstanceLock()) {
  app.quit();
} else {
  app.on('second-instance', () => {
    if (window?.isMinimized()) window.restore();
    window?.focus();
  });
  app.on('window-all-closed', () => app.quit());
  app.on('before-quit', () => job?.abort());

  void app.whenReady().then(() => {
    const updater = createAppUpdater((status) => send('update', status));
    registerIpc(updater);
    createWindow();
    updater.check();
    if (app.isPackaged && process.platform === 'win32') void updateTools(updatedTools());
  });
}

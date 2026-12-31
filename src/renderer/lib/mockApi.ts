import type { Progress, RipApi, RipResult } from '../../shared/types';

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

/**
 * Preview data for working on the interface without Electron.
 * A link containing "fail" shows the error state.
 */
export function createMockApi(): RipApi {
  const listeners = new Set<(progress: Progress) => void>();
  const emit = (progress: Progress) => listeners.forEach((listener) => listener(progress));
  let cancelled = false;
  const sample = { path: 'C:\\Users\\you\\Videos\\Studio session.mp4', name: 'Studio session.mp4' };

  return {
    async rip({ source, format }): Promise<RipResult> {
      cancelled = false;
      emit({ phase: 'preparing', percent: null });
      await wait(700);
      for (let percent = 0; percent <= 100; percent += 4) {
        if (cancelled) return { status: 'cancelled' };
        emit({ phase: source.kind === 'url' ? 'downloading' : 'converting', percent });
        await wait(90);
      }
      if (source.kind === 'url' && source.url.includes('fail')) {
        return { status: 'error', message: "ripAudio couldn't download this link.", details: 'ERROR: Unsupported URL' };
      }
      return { status: 'done', path: `C:\\Users\\you\\Music\\ripAudio\\Studio session.${format}` };
    },
    cancel: () => {
      cancelled = true;
    },
    onProgress(listener) {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
    pickFile: async () => sample,
    describeFile: (file) => ({ path: file.name, name: file.name }),
    readClipboard: async () => 'https://soundcloud.com/artist/late-night-demo',
    reveal: () => undefined,
    getVersion: async () => '1.0.0',
    setTheme: () => undefined,
    update: {
      check: () => undefined,
      get: async () => ({ state: 'current' }),
      onChange: () => () => undefined,
    },
    window: { minimize: () => undefined, close: () => undefined, setHeight: () => undefined },
  };
}

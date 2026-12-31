import { spawn, execFile } from 'node:child_process';
import { createInterface } from 'node:readline';

export class CancelledError extends Error {}

/** Stops a process together with anything it started (yt-dlp starts ffmpeg and deno). */
function killTree(pid: number): void {
  if (process.platform === 'win32') {
    execFile('taskkill', ['/pid', String(pid), '/t', '/f'], () => undefined);
    return;
  }
  try {
    process.kill(-pid, 'SIGKILL');
  } catch {
    // The process already exited.
  }
}

export function run(
  command: string,
  args: string[],
  options: { signal: AbortSignal; onLine?: (line: string) => void; timeoutMs?: number },
): Promise<string> {
  const { signal, onLine, timeoutMs } = options;
  return new Promise((resolve, reject) => {
    if (signal.aborted) return reject(new CancelledError());

    const child = spawn(command, args, {
      windowsHide: true,
      detached: process.platform !== 'win32',
      env: { ...process.env, PYTHONIOENCODING: 'utf-8' },
    });
    const output: string[] = [];
    const errors: string[] = [];
    const stop = () => child.pid && killTree(child.pid);
    const timer = timeoutMs ? setTimeout(stop, timeoutMs) : undefined;
    signal.addEventListener('abort', stop, { once: true });

    const collect = (stream: NodeJS.ReadableStream, into: string[]) =>
      createInterface({ input: stream }).on('line', (line) => {
        into.push(line);
        if (into.length > 200) into.shift();
        onLine?.(line);
      });
    collect(child.stdout, output);
    collect(child.stderr, errors);

    const cleanUp = () => {
      clearTimeout(timer);
      signal.removeEventListener('abort', stop);
    };
    child.on('error', (error) => {
      cleanUp();
      reject(error);
    });
    child.on('close', (code) => {
      cleanUp();
      if (signal.aborted) return reject(new CancelledError());
      if (code === 0) return resolve(output.join('\n'));
      const message = (errors.join('\n').trim() || output.join('\n').trim()).slice(-1800);
      reject(new Error(message || `The process exited with code ${code}.`));
    });
  });
}

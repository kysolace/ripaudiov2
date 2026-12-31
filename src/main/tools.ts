import { existsSync } from 'node:fs';
import path from 'node:path';

export type ToolName = 'yt-dlp' | 'ffmpeg' | 'ffprobe' | 'deno';

export const exeName = (tool: ToolName) => (process.platform === 'win32' ? `${tool}.exe` : tool);

/**
 * Looks in the given folders in order (updated copies first, then bundled ones),
 * and finally on PATH.
 */
export function createToolFinder(folders: string[]) {
  return (tool: ToolName): string | null => {
    const onPath = (process.env.PATH ?? '').split(path.delimiter).filter(Boolean);
    for (const folder of [...folders, ...onPath]) {
      const candidate = path.join(folder, exeName(tool));
      if (existsSync(candidate)) return candidate;
    }
    return null;
  };
}

export type ToolFinder = ReturnType<typeof createToolFinder>;

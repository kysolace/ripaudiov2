import { copyFile, mkdir, mkdtemp, readdir, rename, rm, stat } from 'node:fs/promises';
import path from 'node:path';
import { BITRATES, type Progress, type RipRequest, type RipResult } from '../shared/types';
import { parseMediaUrl } from '../shared/url';
import { isVideoFile } from '../shared/video';
import { convertArgs, downloadArgs, titleArgs } from './args';
import { createConvertParser, fallbackTitle, parseDownloadPercent, safeFileName } from './parse';
import { CancelledError, run } from './process';
import type { ToolFinder } from './tools';

export interface RipperDeps {
  findTool: ToolFinder;
  /** Shows the save dialog. Resolves to null when the user dismisses it. */
  chooseTarget(suggestedName: string, format: RipRequest['format']): Promise<string | null>;
  onProgress(progress: Progress): void;
}

/** How much of the progress bar the download itself fills. */
const DOWNLOAD_SHARE = 0.95;

const MISSING_TOOLS: RipResult = {
  status: 'error',
  message: 'Required media tools were not found.',
  details: 'Reinstall ripAudio, or put yt-dlp, ffmpeg and ffprobe on PATH.',
};

/** Writes to a temporary file first, so a failed or cancelled job never damages the target. */
async function moveInto(from: string, to: string): Promise<void> {
  try {
    await rename(from, to);
  } catch {
    await copyFile(from, to); // rename fails across drives
  }
}

export async function rip(request: RipRequest, deps: RipperDeps, signal: AbortSignal): Promise<RipResult> {
  const { source, format, bitrate } = request;
  if (!['mp3', 'wav'].includes(format) || !BITRATES.includes(bitrate)) {
    return { status: 'error', message: 'Unsupported output settings.' };
  }

  const ffmpeg = deps.findTool('ffmpeg');
  if (!ffmpeg) return MISSING_TOOLS;

  let workDir: string | null = null;
  try {
    deps.onProgress({ phase: 'preparing', percent: null });

    let title: string;
    let ytDlp: string | null = null;
    const deno = deps.findTool('deno');
    let url: URL | null = null;

    if (source.kind === 'url') {
      url = parseMediaUrl(source.url);
      if (!url) return { status: 'error', message: 'Paste a valid link.' };
      ytDlp = deps.findTool('yt-dlp');
      if (!ytDlp) return MISSING_TOOLS;
      const found = await run(ytDlp, titleArgs(url.href, deno), { signal, timeoutMs: 15_000 }).catch((error) => {
        if (error instanceof CancelledError) throw error;
        return ''; // A missing title is not fatal; the download reports real problems.
      });
      title = found.split('\n')[0]?.trim() || fallbackTitle(url);
    } else {
      const info = path.isAbsolute(source.path) ? await stat(source.path).catch(() => null) : null;
      if (!info?.isFile()) return { status: 'error', message: 'That file could not be found.' };
      if (!isVideoFile(source.path)) return { status: 'error', message: 'Choose a video file.' };
      title = path.parse(source.path).name;
    }

    deps.onProgress({ phase: 'saving', percent: null });
    const target = await deps.chooseTarget(`${safeFileName(title)}.${format}`, format);
    if (!target) return { status: 'cancelled' };
    if (signal.aborted) throw new CancelledError();

    await mkdir(path.dirname(target), { recursive: true });
    workDir = await mkdtemp(path.join(path.dirname(target), '.ripaudio-'));
    const staged = path.join(workDir, `output.${format}`);

    if (source.kind === 'url') {
      deps.onProgress({ phase: 'downloading', percent: null });
      await run(
        ytDlp!,
        downloadArgs({
          url: url!.href,
          format,
          bitrate,
          ffmpegDir: path.dirname(ffmpeg),
          deno,
          outputTemplate: path.join(workDir.replaceAll('%', '%%'), 'output.%(ext)s'),
        }),
        {
          signal,
          onLine: (line) => {
            const percent = parseDownloadPercent(line);
            if (percent === null) return;
            // yt-dlp still encodes the audio afterwards and reports nothing while it does,
            // so the bar keeps the last few percent until the file is saved.
            deps.onProgress({ phase: 'downloading', percent: percent * DOWNLOAD_SHARE });
          },
        },
      );
    } else {
      deps.onProgress({ phase: 'downloading', percent: null });
      const parse = createConvertParser();
      await run(ffmpeg, convertArgs(source.path, staged, format, bitrate), {
        signal,
        onLine: (line) => {
          const percent = parse(line);
          // 100% is reserved for the saved file.
          if (percent !== null) deps.onProgress({ phase: 'downloading', percent: Math.min(99, percent) });
        },
      });
    }

    if (!(await readdir(workDir)).includes(`output.${format}`)) {
      throw new Error('The audio file was not produced.');
    }
    await moveInto(staged, target);
    return { status: 'done', path: target };
  } catch (error) {
    if (error instanceof CancelledError) return { status: 'cancelled' };
    return {
      status: 'error',
      message: source.kind === 'url' ? "ripAudio couldn't download this link." : "ripAudio couldn't convert this file.",
      details: describe(error),
    };
  } finally {
    if (workDir) await rm(workDir, { recursive: true, force: true, maxRetries: 5 }).catch(() => undefined);
  }
}

function describe(error: unknown): string {
  const message = error instanceof Error ? error.message : String(error);
  return /403/.test(message) && /youtube/i.test(message)
    ? `${message}\n\nYouTube refused this request (HTTP 403). Some videos need a PO Token or a signed-in session, which ripAudio does not bypass.`
    : message;
}

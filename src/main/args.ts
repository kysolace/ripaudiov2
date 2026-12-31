import type { Bitrate, Format } from '../shared/types';

export const PROGRESS_PREFIX = 'RIP_PROGRESS:';

/** Options shared by every yt-dlp call. */
function ytDlpBase(deno: string | null): string[] {
  return [
    '--ignore-config',
    '--no-playlist',
    '--encoding', 'utf-8',
    ...(deno ? ['--js-runtimes', `deno:${deno}`] : []),
    '--remote-components', 'ejs:github',
  ];
}

export function titleArgs(url: string, deno: string | null): string[] {
  return [...ytDlpBase(deno), '--no-warnings', '--skip-download', '--print', '%(title)s', '--', url];
}

export function downloadArgs(options: {
  url: string;
  format: Format;
  bitrate: Bitrate;
  ffmpegDir: string;
  deno: string | null;
  outputTemplate: string;
}): string[] {
  const { url, format, bitrate, ffmpegDir, deno, outputTemplate } = options;
  return [
    ...ytDlpBase(deno),
    '--newline',
    '--progress',
    '--concurrent-fragments', '8',
    '--progress-template', `download:${PROGRESS_PREFIX}%(progress._percent_str)s`,
    '--format', 'bestaudio/best',
    '--extract-audio',
    '--audio-format', format,
    ...(format === 'mp3' ? ['--audio-quality', `${bitrate}K`] : []),
    '--ffmpeg-location', ffmpegDir,
    '--output', outputTemplate,
    '--',
    url,
  ];
}

export function convertArgs(input: string, output: string, format: Format, bitrate: Bitrate): string[] {
  return [
    '-hide_banner', '-nostdin', '-y',
    '-i', input,
    '-vn',
    '-map', '0:a:0',
    '-map_metadata', '0',
    ...(format === 'mp3' ? ['-c:a', 'libmp3lame', '-b:a', `${bitrate}k`] : ['-c:a', 'pcm_s32le']),
    '-progress', 'pipe:1',
    '-nostats',
    output,
  ];
}

import { execFileSync } from 'node:child_process';
import { existsSync, mkdtempSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { downloadArgs } from '../src/main/args';
import { createConvertParser, parseDownloadPercent, safeFileName } from '../src/main/parse';
import { rip, type RipperDeps } from '../src/main/ripper';
import { createToolFinder } from '../src/main/tools';
import { parseMediaUrl } from '../src/shared/url';

describe('input handling', () => {
  it('accepts only http links', () => {
    expect(parseMediaUrl(' https://youtu.be/abc ')).not.toBeNull();
    expect(parseMediaUrl('file:///c:/secret')).toBeNull();
    expect(parseMediaUrl('--exec calc')).toBeNull();
  });
  it('keeps the link after -- and sets bitrate only for MP3', () => {
    const base = { url: 'https://x.test/a', bitrate: 192, ffmpegDir: 'f', deno: null, outputTemplate: 'o' } as const;
    const mp3 = downloadArgs({ ...base, format: 'mp3' });
    expect(mp3.slice(-2)).toEqual(['--', 'https://x.test/a']);
    expect(mp3).toContain('192K');
    expect(downloadArgs({ ...base, format: 'wav' })).not.toContain('--audio-quality');
  });
  it('makes Windows-safe file names', () => {
    expect(safeFileName('a/b:c?. ')).toBe('a_b_c_');
    expect(safeFileName('CON')).toBe('_CON');
    expect(safeFileName('...')).toBe('audio');
  });
  it('reads progress', () => {
    expect(parseDownloadPercent('RIP_PROGRESS: 42.5%')).toBe(42.5);
    const parse = createConvertParser();
    parse('  Duration: 00:00:10.00, start: 0');
    expect(parse('out_time=00:00:05.000000')).toBe(50);
  });
});

const hasFfmpeg = createToolFinder([])('ffmpeg') !== null;

describe.skipIf(!hasFfmpeg)('conversion with real ffmpeg', () => {
  const folder = mkdtempSync(path.join(tmpdir(), 'rip-test-'));
  const video = path.join(folder, 'clip.mp4');
  if (hasFfmpeg) {
    execFileSync('ffmpeg', ['-loglevel', 'error', '-f', 'lavfi', '-i', 'testsrc=d=2', '-f', 'lavfi', '-i', 'sine=d=2', '-shortest', video]);
  }
  const deps = (target: string | null): RipperDeps => ({
    findTool: createToolFinder([]),
    chooseTarget: async () => target,
    onProgress: () => undefined,
  });
  const request = { source: { kind: 'file', path: video }, bitrate: 128 } as const;

  it.each(['mp3', 'wav'] as const)('writes a %s file and leaves no temporary files', async (format) => {
    const target = path.join(folder, `out.${format}`);
    const result = await rip({ ...request, format }, deps(target), new AbortController().signal);
    expect(result).toEqual({ status: 'done', path: target });
    expect(existsSync(target)).toBe(true);
    expect(readdirSync(folder).some((name) => name.startsWith('.ripaudio-'))).toBe(false);
  });
  it('treats a dismissed save dialog as cancelled', async () => {
    const result = await rip({ ...request, format: 'mp3' }, deps(null), new AbortController().signal);
    expect(result.status).toBe('cancelled');
  });
  it('reports a file without audio and keeps the existing target', async () => {
    const broken = path.join(folder, 'broken.mp4');
    const target = path.join(folder, 'keep.mp3');
    writeFileSync(broken, 'not a video');
    writeFileSync(target, 'original');
    const result = await rip(
      { source: { kind: 'file', path: broken }, format: 'mp3', bitrate: 128 },
      deps(target),
      new AbortController().signal,
    );
    expect(result.status).toBe('error');
    expect(readFileSync(target, 'utf8')).toBe('original');
  });
});

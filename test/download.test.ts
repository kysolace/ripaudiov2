import { chmodSync, mkdtempSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { rip } from '../src/main/ripper';
import { createToolFinder } from '../src/main/tools';
import type { Progress } from '../src/shared/types';

// Stand-in tools are shell scripts, so this runs on Linux and macOS only.
describe.skipIf(process.platform === 'win32')('link download', () => {
  const folder = mkdtempSync(path.join(tmpdir(), 'rip-dl-'));
  const script = (name: string, body: string) => {
    const file = path.join(folder, name);
    writeFileSync(file, `#!/bin/sh\n${body}\n`);
    chmodSync(file, 0o755);
  };
  script('ffmpeg', 'exit 0');
  script(
    'yt-dlp',
    `case "$*" in
  *--skip-download*) echo "My: Song"; exit 0;;
esac
while [ $# -gt 0 ]; do [ "$1" = "--output" ] && out="$2"; [ "$1" = "--" ] && url="$2"; shift; done
case "$url" in
  *slow*) sleep 30;;
  *fail*) echo "ERROR: nope" >&2; exit 1;;
esac
echo "RIP_PROGRESS: 50.0%"
printf audio > "$(printf %s "$out" | sed 's/%(ext)s/mp3/')"`,
  );

  const download = async (url: string, signal = new AbortController().signal) => {
    const progress: Progress[] = [];
    let suggested = '';
    const target = path.join(folder, 'saved.mp3');
    const result = await rip(
      { source: { kind: 'url', url }, format: 'mp3', bitrate: 320 },
      {
        findTool: createToolFinder([folder]),
        chooseTarget: async (name) => ((suggested = name), target),
        onProgress: (step) => progress.push(step),
      },
      signal,
    );
    return { result, progress, suggested, target };
  };
  const leftovers = () => readdirSync(folder).filter((name) => name.startsWith('.ripaudio-'));

  it('suggests the title, reports progress and saves the file', async () => {
    const { result, progress, suggested, target } = await download('https://example.test/song');
    expect(result).toEqual({ status: 'done', path: target });
    expect(suggested).toBe('My_ Song.mp3');
    expect(progress).toContainEqual({ phase: 'downloading', percent: 50 });
    expect(readFileSync(target, 'utf8')).toBe('audio');
    expect(leftovers()).toEqual([]);
  });
  it('returns the downloader error', async () => {
    const { result } = await download('https://example.test/fail');
    expect(result).toMatchObject({ status: 'error', details: 'ERROR: nope' });
  });
  it('can be cancelled', async () => {
    const controller = new AbortController();
    setTimeout(() => controller.abort(), 300);
    const { result } = await download('https://example.test/slow', controller.signal);
    expect(result.status).toBe('cancelled');
    expect(leftovers()).toEqual([]);
  });
});

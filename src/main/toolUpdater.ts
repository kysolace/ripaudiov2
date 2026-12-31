import { createHash } from 'node:crypto';
import { createReadStream, createWriteStream, existsSync } from 'node:fs';
import { appendFile, mkdir, mkdtemp, readdir, readFile, rename, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { Readable } from 'node:stream';
import { pipeline } from 'node:stream/promises';
import { run } from './process';
import { TOOL_SOURCES, type ToolSource } from '../shared/toolSources.mjs';

interface Asset {
  name: string;
  browser_download_url: string;
  digest?: string | null;
}

async function sha256(file: string): Promise<string> {
  const hash = createHash('sha256');
  await pipeline(createReadStream(file), hash);
  return hash.digest('hex');
}

async function findFile(folder: string, name: string): Promise<string | null> {
  const entries = await readdir(folder, { recursive: true, withFileTypes: true });
  const match = entries.find((entry) => entry.isFile() && entry.name.toLowerCase() === name);
  return match ? path.join(match.parentPath, match.name) : null;
}

async function updateTool(source: ToolSource, folder: string, versions: Record<string, string>): Promise<void> {
  const response = await fetch(`https://api.github.com/repos/${source.repo}/releases/latest`, {
    headers: { 'User-Agent': 'ripAudio', Accept: 'application/vnd.github+json' },
  });
  if (!response.ok) throw new Error(`Release lookup returned ${response.status}.`);
  const release = (await response.json()) as { tag_name: string; assets: Asset[] };
  const asset = release.assets.find((item) => item.name === source.asset);
  if (!asset?.digest?.startsWith('sha256:')) throw new Error(`${source.asset} has no verifiable download.`);

  // The digest changes with every build, even when a release tag does not.
  const installed = source.files.every((file) => existsSync(path.join(folder, file)));
  if (installed && versions[source.asset] === asset.digest) return;

  const temp = await mkdtemp(path.join(tmpdir(), 'ripaudio-update-'));
  try {
    const download = path.join(temp, asset.name);
    const file = await fetch(asset.browser_download_url);
    if (!file.ok || !file.body) throw new Error(`Download returned ${file.status}.`);
    await pipeline(Readable.fromWeb(file.body as Parameters<typeof Readable.fromWeb>[0]), createWriteStream(download));
    if (`sha256:${await sha256(download)}` !== asset.digest) throw new Error('Checksum mismatch.');

    // Windows ships tar.exe, which reads zip archives.
    const tar = path.join(process.env.SystemRoot ?? 'C:\\Windows', 'System32', 'tar.exe');
    if (asset.name.endsWith('.zip')) {
      await run(tar, ['-xf', download, '-C', temp], { signal: new AbortController().signal });
    }
    for (const name of source.files) {
      const found = await findFile(temp, name);
      if (!found) throw new Error(`${name} is missing from the download.`);
      const staged = path.join(folder, `${name}.new`);
      await writeFile(staged, await readFile(found));
      await rename(staged, path.join(folder, name));
    }
    versions[source.asset] = asset.digest;
  } finally {
    await rm(temp, { recursive: true, force: true });
  }
}

/** Keeps the media tools current. Failures are logged and never block the app. */
export async function updateTools(folder: string): Promise<void> {
  await mkdir(folder, { recursive: true });
  const versionsFile = path.join(folder, 'versions.json');
  const versions = await readFile(versionsFile, 'utf8')
    .then((text) => JSON.parse(text) as Record<string, string>)
    .catch((): Record<string, string> => ({}));

  for (const source of TOOL_SOURCES) {
    try {
      await updateTool(source, folder, versions);
      await writeFile(versionsFile, JSON.stringify(versions, null, 2));
    } catch (error) {
      const line = `[${new Date().toISOString()}] ${source.asset}: ${String(error)}\n`;
      await appendFile(path.join(folder, 'updater.log'), line).catch(() => undefined);
    }
  }
}

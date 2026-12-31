// Downloads the Windows media tools into ./tools so they ship inside the installer.
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { copyFileSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { TOOL_SOURCES } from '../src/shared/toolSources.mjs';

const headers = { 'User-Agent': 'ripAudio-build' };
if (process.env.GITHUB_TOKEN) headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;

mkdirSync('tools', { recursive: true });
for (const { repo, asset, files } of TOOL_SOURCES) {
  const release = await (await fetch(`https://api.github.com/repos/${repo}/releases/latest`, { headers })).json();
  const match = release.assets?.find((item) => item.name === asset);
  if (!match) throw new Error(`${asset} not found in ${repo}`);

  const temp = mkdtempSync(path.join(tmpdir(), 'ripaudio-'));
  const download = path.join(temp, asset);
  const bytes = Buffer.from(await (await fetch(match.browser_download_url)).arrayBuffer());
  const digest = `sha256:${createHash('sha256').update(bytes).digest('hex')}`;
  if (match.digest && match.digest !== digest) throw new Error(`Checksum mismatch for ${asset}`);
  writeFileSync(download, bytes);

  if (asset.endsWith('.zip')) {
    const tar = path.join(process.env.SystemRoot ?? 'C:\\Windows', 'System32', 'tar.exe');
    execFileSync(tar, ['-xf', download, '-C', temp]);
  }
  const entries = readdirSync(temp, { recursive: true, withFileTypes: true });
  for (const name of files) {
    const found = entries.find((entry) => entry.isFile() && entry.name === name);
    if (!found) throw new Error(`${name} missing from ${asset}`);
    copyFileSync(path.join(found.parentPath, found.name), path.join('tools', name));
  }
  rmSync(temp, { recursive: true, force: true });
  console.log(`fetched ${files.join(', ')} (${readFileSync(path.join('tools', files[0])).length} bytes)`);
}

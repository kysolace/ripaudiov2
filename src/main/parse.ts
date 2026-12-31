import { PROGRESS_PREFIX } from './args';

export function parseDownloadPercent(line: string): number | null {
  const at = line.indexOf(PROGRESS_PREFIX);
  if (at < 0) return null;
  const value = Number.parseFloat(line.slice(at + PROGRESS_PREFIX.length));
  return Number.isFinite(value) ? Math.min(100, Math.max(0, value)) : null;
}

const toSeconds = (h: string, m: string, s: string) => Number(h) * 3600 + Number(m) * 60 + Number(s);

/** Reads ffmpeg output and turns it into a percentage once the duration is known. */
export function createConvertParser(): (line: string) => number | null {
  let duration = 0;
  return (line) => {
    const total = /Duration:\s*(\d+):(\d+):(\d+(?:\.\d+)?)/.exec(line);
    if (total && !duration) duration = toSeconds(total[1]!, total[2]!, total[3]!);
    const at = /^out_time=(\d+):(\d+):(\d+(?:\.\d+)?)/.exec(line);
    if (!at || !duration) return null;
    return Math.min(100, (toSeconds(at[1]!, at[2]!, at[3]!) / duration) * 100);
  };
}

export function safeFileName(title: string): string {
  const cleaned = title
    .replace(/[<>:"/\\|?*\u0000-\u001f]/g, '_')
    .slice(0, 150)
    .replace(/[. ]+$/, '')
    .trim();
  if (!cleaned) return 'audio';
  return /^(con|prn|aux|nul|com\d|lpt\d)(\.|$)/i.test(cleaned) ? `_${cleaned}` : cleaned;
}

export function fallbackTitle(url: URL): string {
  const segment = url.pathname.split('/').filter(Boolean).pop() ?? '';
  let decoded = segment;
  try {
    decoded = decodeURIComponent(segment);
  } catch {
    // Keep the raw segment if it is not valid percent-encoding.
  }
  const name = decoded.replace(/\.[a-z0-9]{1,5}$/i, '');
  return name.length > 2 ? name : 'audio';
}

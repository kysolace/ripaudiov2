/** Path rules per host: a link has to point at a piece of media, not just at the site. */
const YOUTUBE = (url: URL) =>
  /^\/(shorts|live|embed)\/[\w-]+/.test(url.pathname) || (url.pathname === '/watch' && !!url.searchParams.get('v'));
const SOUNDCLOUD = (url: URL) => /^\/[^/]+\/[^/]+/.test(url.pathname);
const INSTAGRAM = (url: URL) => /^(\/[\w.]+)?\/(reel|reels|share\/reel)\/[\w-]+/.test(url.pathname);
const TIKTOK = (url: URL) => /^\/(@[^/]+\/video\/\d+|t\/\w+)/.test(url.pathname);
const SHORT_LINK = (url: URL) => /^\/[\w-]+/.test(url.pathname);

const HOSTS: Record<string, (url: URL) => boolean> = {
  'youtube.com': YOUTUBE,
  'm.youtube.com': YOUTUBE,
  'music.youtube.com': YOUTUBE,
  'youtu.be': SHORT_LINK,
  'soundcloud.com': SOUNDCLOUD,
  'm.soundcloud.com': SOUNDCLOUD,
  'on.soundcloud.com': SHORT_LINK,
  'instagram.com': INSTAGRAM,
  'tiktok.com': TIKTOK,
  'm.tiktok.com': TIKTOK,
  'vm.tiktok.com': SHORT_LINK,
  'vt.tiktok.com': SHORT_LINK,
};

/**
 * Returns the link as a URL if it points at YouTube, SoundCloud, an Instagram Reel or TikTok.
 * "https://" is added when the link has no scheme.
 */
export function parseMediaUrl(value: string): URL | null {
  const text = value.trim();
  if (!text || /\s/.test(text)) return null;
  try {
    const url = new URL(/^[a-z][a-z\d+.-]*:\/\//i.test(text) ? text : `https://${text}`);
    if (!['http:', 'https:'].includes(url.protocol) || url.username || url.password || url.port) return null;
    const host = url.hostname.replace(/^www\./, '');
    return Object.hasOwn(HOSTS, host) && HOSTS[host]!(url) ? url : null;
  } catch {
    return null;
  }
}

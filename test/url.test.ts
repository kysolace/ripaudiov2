import { describe, expect, it } from 'vitest';
import { parseMediaUrl } from '../src/shared/url';

describe('supported links', () => {
  it.each([
    'https://www.youtube.com/watch?v=abc123',
    'youtube.com/watch?v=abc123&list=xyz',
    'youtu.be/abc123?si=x',
    'www.youtube.com/shorts/abc123',
    'music.youtube.com/watch?v=abc123',
    'soundcloud.com/artist/track',
    'http://on.soundcloud.com/AbC12',
    'instagram.com/reel/Cx_1-a/',
    'www.instagram.com/someone/reel/Cx1/',
    'tiktok.com/@some.one/video/7300000000000000000',
    'vm.tiktok.com/ZM123abc/',
  ])('accepts %s', (link) => expect(parseMediaUrl(link)).not.toBeNull());

  it.each([
    'https://google.com',
    'google.com/watch?v=abc',
    'youtube.com',
    'youtube.com/playlist?list=xyz',
    'soundcloud.com/artist',
    'instagram.com/someone',
    'tiktok.com/@someone',
    'youtube.com.evil.test/watch?v=a',
    'https://youtube.com@evil.test/watch?v=a',
    'file:///c:/secret',
    'javascript:alert(1)',
    '--exec calc',
    'hello',
    '',
  ])('rejects %s', (link) => expect(parseMediaUrl(link)).toBeNull());

  it('adds https:// only when the scheme is missing', () => {
    expect(parseMediaUrl('youtu.be/abc')?.href).toBe('https://youtu.be/abc');
    expect(parseMediaUrl('http://youtu.be/abc')?.href).toBe('http://youtu.be/abc');
  });
});

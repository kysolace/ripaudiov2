import { describe, expect, it } from 'vitest';
import { isVideoFile } from '../src/shared/video';

describe('video files', () => {
  it.each(['a.mp4', 'b.MKV', 'my.song.mov'])('accepts %s', (name) => expect(isVideoFile(name)).toBe(true));
  it.each(['a.mp3', 'a.wav', 'a.m4a', 'notes.txt', 'mp4', 'a.mp4.mp3'])('rejects %s', (name) =>
    expect(isVideoFile(name)).toBe(false),
  );
});

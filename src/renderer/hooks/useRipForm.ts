import { useEffect, useState, type DragEvent, type FormEvent } from 'react';
import type { Bitrate, Format, MediaFile, RipRequest, Source } from '../../shared/types';
import { parseMediaUrl } from '../../shared/url';
import { isVideoFile } from '../../shared/video';
import { api } from '../lib/api';

export type Mode = 'url' | 'file';

function stored<T>(key: string, fallback: T): T {
  try {
    const value = localStorage.getItem(key);
    return value ? (JSON.parse(value) as T) : fallback;
  } catch {
    return fallback;
  }
}

/** Everything the user chooses before saving, plus validation and drag and drop. */
export function useRipForm(options: { busy: boolean; onEdit(): void; onSubmit(request: RipRequest): void }) {
  const { busy, onEdit, onSubmit } = options;
  const [mode, setMode] = useState<Mode>('url');
  const [url, setUrl] = useState('');
  const [file, setFile] = useState<MediaFile | null>(null);
  const [format, setFormat] = useState<Format>(() => stored('format', 'mp3'));
  const [bitrate, setBitrate] = useState<Bitrate>(() => stored('bitrate', 320));
  const [error, setError] = useState<string | null>(null);
  const [dragging, setDragging] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem('format', JSON.stringify(format));
      localStorage.setItem('bitrate', JSON.stringify(bitrate));
    } catch {
      // Preferences are optional.
    }
  }, [format, bitrate]);

  const edit = <T,>(set: (value: T) => void) => (value: T) => {
    set(value);
    setError(null);
    onEdit();
  };

  function submit(event: FormEvent) {
    event.preventDefault();
    let source: Source;
    if (mode === 'url') {
      if (!parseMediaUrl(url)) return setError('Paste a valid link');
      source = { kind: 'url', url: url.trim() };
    } else {
      if (!file) return setError('Choose a video file');
      source = { kind: 'file', path: file.path };
    }
    setError(null);
    onSubmit({ source, format, bitrate });
  }

  // A file can be dropped anywhere on the window.
  const dropHandlers = {
    onDragOver(event: DragEvent) {
      if (!event.dataTransfer.types.includes('Files')) return;
      event.preventDefault();
      if (!busy) setDragging(true);
    },
    onDragLeave(event: DragEvent) {
      if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setDragging(false);
    },
    onDrop(event: DragEvent) {
      event.preventDefault();
      setDragging(false);
      const dropped = event.dataTransfer.files[0];
      const media = dropped && !busy ? api.describeFile(dropped) : null;
      if (!media) return;
      setMode('file');
      onEdit();
      // The file dialog only offers video files; dropped files need the same check.
      if (!isVideoFile(media.name)) return setError('Choose a video file');
      edit<MediaFile | null>(setFile)(media);
    },
  };

  return {
    mode, url, file, format, bitrate, error, dragging, dropHandlers, submit,
    setMode: edit<Mode>(setMode),
    setUrl: edit<string>(setUrl),
    setFile: edit<MediaFile | null>(setFile),
    setFormat: edit<Format>(setFormat),
    setBitrate: edit<Bitrate>(setBitrate),
  };
}

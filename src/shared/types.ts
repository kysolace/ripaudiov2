export const BITRATES = [320, 256, 192, 128, 96] as const;
export type Bitrate = (typeof BITRATES)[number];
export type Format = 'mp3' | 'wav';
export type Source = { kind: 'url'; url: string } | { kind: 'file'; path: string };

export interface RipRequest {
  source: Source;
  format: Format;
  bitrate: Bitrate;
}

export interface Progress {
  phase: 'preparing' | 'saving' | 'downloading' | 'converting';
  /** null means the total is unknown. */
  percent: number | null;
}

export type RipResult =
  | { status: 'done'; path: string }
  | { status: 'cancelled' }
  | { status: 'error'; message: string; details?: string };

export type UpdateState = 'unsupported' | 'idle' | 'checking' | 'current' | 'available' | 'downloading' | 'installing' | 'error';

export interface UpdateStatus {
  state: UpdateState;
  /** Set once a newer version has been found. */
  version?: string;
  percent?: number;
  error?: string;
}

export type Theme = 'dark' | 'light';

export interface MediaFile {
  path: string;
  name: string;
}

export interface RipApi {
  rip(request: RipRequest): Promise<RipResult>;
  cancel(): void;
  onProgress(listener: (progress: Progress) => void): () => void;
  pickFile(): Promise<MediaFile | null>;
  describeFile(file: File): MediaFile | null;
  readClipboard(): Promise<string>;
  reveal(path: string): void;
  getVersion(): Promise<string>;
  setTheme(theme: Theme): void;
  update: {
    /** Checks for an update, and downloads and installs one if found. */
    run(): void;
    get(): Promise<UpdateStatus>;
    onChange(listener: (status: UpdateStatus) => void): () => void;
  };
  window: {
    minimize(): void;
    close(): void;
    setHeight(height: number): void;
  };
}

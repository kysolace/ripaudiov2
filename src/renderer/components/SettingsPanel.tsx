import { ArrowDownToLine, Check, CircleAlert, LoaderCircle, Moon, RefreshCw, Sun } from 'lucide-react';
import { useEffect, useRef, type ReactNode } from 'react';
import { BITRATES, type Bitrate, type Theme, type UpdateStatus } from '../../shared/types';
import { describeUpdate } from '../lib/status';
import { SegmentedControl } from './SegmentedControl';
import { Switch } from './Switch';

interface Props {
  open: boolean;
  theme: Theme;
  onTheme(theme: Theme): void;
  bitrate: Bitrate;
  onBitrate(bitrate: Bitrate): void;
  showTips: boolean;
  onShowTips(show: boolean): void;
  version: string;
  update: UpdateStatus;
  /** A rip is running, so an update cannot start yet. */
  busy: boolean;
  onUpdate(): void;
  onClose(): void;
}

const THEMES: { value: Theme; label: ReactNode }[] = [
  { value: 'dark', label: <><Moon size={14} /> Dark</> },
  { value: 'light', label: <><Sun size={14} /> Light</> },
];

function StatusIcon({ state }: { state: UpdateStatus['state'] }) {
  if (state === 'checking') return <LoaderCircle size={14} className="animate-spin text-soft" />;
  if (state === 'current') return <Check size={14} className="text-accent-ink" />;
  if (state === 'error') return <CircleAlert size={14} className="text-danger" />;
  if (state === 'available') return <CircleAlert size={14} className="text-warn" />;
  return null;
}

export function SettingsPanel({ open, theme, onTheme, bitrate, onBitrate, showTips, onShowTips, version, update, busy, onUpdate, onClose }: Props) {
  const panel = useRef<HTMLElement>(null);
  useEffect(() => {
    if (open) panel.current?.focus();
  }, [open]);
  const available = update.state === 'available';
  const message = describeUpdate(update);
  const Icon = available ? ArrowDownToLine : RefreshCw;

  return (
    <section
      ref={panel}
      tabIndex={-1}
      aria-label="Settings"
      onKeyDown={(event) => event.key === 'Escape' && onClose()}
      inert={!open}
      // Shares a grid cell with the main view, so the window always fits the taller of the two.
      // Visibility is only transitioned on the way out, so the panel can take focus as soon as it opens.
      className={`z-[5] col-start-1 row-start-1 flex flex-col gap-2 bg-surface px-6 pt-1 pb-3 outline-none duration-200 ease-out ${
        open ? 'visible translate-x-0 opacity-100 transition-[opacity,translate]' : 'invisible -translate-x-3 opacity-0 transition-[opacity,translate,visibility]'
      }`}
    >
      <div className="flex flex-col gap-2">
        <h2 className="text-xs font-medium text-muted">Appearance</h2>
        <SegmentedControl label="Theme" options={THEMES} value={theme} onChange={onTheme} />
      </div>
      <div className="flex flex-col gap-2">
        <h2 className="text-xs font-medium text-muted">Default MP3 bitrate (kbps)</h2>
        <SegmentedControl
          label="Default MP3 bitrate in kbps"
          options={BITRATES.map((value) => ({ value, label: value }))}
          value={bitrate}
          onChange={onBitrate}
        />
        <div className="flex justify-between px-1 text-xs">
          <span className="text-accent-ink">Best quality</span>
          <span className="text-muted">Smallest file</span>
        </div>
      </div>
      <Switch label="Show audio format tips" checked={showTips} onChange={onShowTips} />
      <div className="flex flex-col gap-2">
        <h2 className="text-xs font-medium text-muted">Software version</h2>
        <div className="flex items-center justify-between gap-3 rounded-xl border border-line bg-field px-3 py-2">
          <div className="flex min-w-0 flex-col gap-1">
            <p className="text-sm font-medium text-fg tabular-nums">ripAudio {version && `v${version}`}</p>
            {message && (
              <p role="status" title={update.error} className="flex items-center gap-2 text-xs text-soft">
                <StatusIcon state={update.state} />
                {message}
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={onUpdate}
            disabled={!['idle', 'current', 'error', 'available'].includes(update.state) || (available && busy)}
            className="control flex h-8 shrink-0 items-center justify-center gap-2 rounded-lg border border-line px-3 text-xs font-medium text-fg enabled:hover:bg-hover"
          >
            <Icon size={14} /> {available ? 'Install update' : 'Check for updates'}
          </button>
        </div>
      </div>
    </section>
  );
}

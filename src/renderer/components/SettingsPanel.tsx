import { Check, CircleAlert, LoaderCircle, Moon, RefreshCw, Sun } from 'lucide-react';
import { motion } from 'motion/react';
import { useEffect, useRef, type ReactNode } from 'react';
import type { Theme, UpdateStatus } from '../../shared/types';
import { describeUpdate } from '../lib/status';
import { SegmentedControl } from './SegmentedControl';

interface Props {
  theme: Theme;
  onTheme(theme: Theme): void;
  version: string;
  update: UpdateStatus;
  onCheck(): void;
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

export function SettingsPanel({ theme, onTheme, version, update, onCheck, onClose }: Props) {
  const panel = useRef<HTMLElement>(null);
  useEffect(() => panel.current?.focus(), []);

  return (
    <motion.section
      ref={panel}
      tabIndex={-1}
      aria-label="Settings"
      onKeyDown={(event) => event.key === 'Escape' && onClose()}
      initial={{ opacity: 0, x: -12 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -12 }}
      transition={{ type: 'spring', stiffness: 500, damping: 38 }}
      className="absolute inset-0 flex flex-col gap-6 overflow-auto bg-surface px-6 pb-6 outline-none"
    >
      <div className="flex flex-col gap-2">
        <h2 className="text-xs font-medium text-muted">Appearance</h2>
        <SegmentedControl label="Theme" options={THEMES} value={theme} onChange={onTheme} />
      </div>
      <div className="flex flex-col gap-2">
        <h2 className="text-xs font-medium text-muted">Software update</h2>
        <div className="flex flex-col gap-4 rounded-xl border border-line bg-field p-4">
          <div className="flex flex-col gap-1">
            <p className="text-sm font-medium text-fg tabular-nums">ripAudio {version && `v${version}`}</p>
            <p role="status" title={update.error} className="flex items-center gap-2 text-xs text-soft">
              <StatusIcon state={update.state} />
              {describeUpdate(update)}
            </p>
          </div>
          <button
            type="button"
            onClick={onCheck}
            disabled={update.state !== 'current' && update.state !== 'error'}
            className="control flex h-9 items-center justify-center gap-2 rounded-lg border border-line text-xs font-medium text-fg enabled:hover:bg-hover"
          >
            <RefreshCw size={14} /> Check for updates
          </button>
        </div>
        <p className="text-xs text-muted">Updates install automatically when ripAudio starts.</p>
      </div>
    </motion.section>
  );
}

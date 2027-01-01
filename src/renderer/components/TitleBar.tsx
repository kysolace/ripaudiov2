import { ArrowLeft, Minus, Settings, X } from 'lucide-react';
import type { Theme } from '../../shared/types';
import { api } from '../lib/api';
import { ThemeToggle } from './ThemeToggle';
import { Tooltip } from './Tooltip';

interface Props {
  settingsOpen: boolean;
  updateAvailable: boolean;
  onToggleSettings(): void;
  theme: Theme;
  onTheme(theme: Theme): void;
}

export function TitleBar({ settingsOpen, updateAvailable, onToggleSettings, theme, onTheme }: Props) {
  const tooltip = settingsOpen ? 'Back' : updateAvailable ? 'Update available' : 'Settings';
  const label = !settingsOpen && updateAvailable ? 'Settings, update available' : tooltip;
  return (
    <header className="drag relative flex items-center justify-between px-4 py-3">
      {/* Keep first: a later element in a drag region would block the buttons beneath it. */}
      <h1 className="pointer-events-none absolute inset-x-24 text-center text-sm font-semibold tracking-tight text-title">
        ripAudio
      </h1>
      <div className="flex gap-1">
        <Tooltip label={tooltip} align="start">
          <button type="button" className="icon-button relative" aria-label={label} onClick={onToggleSettings}>
            {settingsOpen ? <ArrowLeft size={16} /> : <Settings size={16} />}
            {updateAvailable && !settingsOpen && (
              <span aria-hidden className="absolute top-0.5 right-0.5 grid size-3 place-items-center rounded-full bg-warn text-[9px] leading-none font-bold text-zinc-950 ring-2 ring-surface">
                !
              </span>
            )}
          </button>
        </Tooltip>
        <ThemeToggle theme={theme} onChange={onTheme} />
      </div>
      <div className="flex gap-1">
        <Tooltip label="Minimize">
          <button type="button" className="icon-button" aria-label="Minimize" onClick={api.window.minimize}>
            <Minus size={16} />
          </button>
        </Tooltip>
        <Tooltip label="Close" align="end">
          <button type="button" className="icon-button" aria-label="Close" onClick={api.window.close}>
            <X size={16} />
          </button>
        </Tooltip>
      </div>
    </header>
  );
}

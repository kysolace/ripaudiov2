import { ArrowLeft, Minus, Settings, X } from 'lucide-react';
import { api } from '../lib/api';

interface Props {
  version: string;
  settingsOpen: boolean;
  updateAvailable: boolean;
  onToggleSettings(): void;
}

export function TitleBar({ version, settingsOpen, updateAvailable, onToggleSettings }: Props) {
  const label = settingsOpen ? 'Back' : updateAvailable ? 'Settings, update available' : 'Settings';
  return (
    <header className="drag relative flex items-center justify-between px-4 py-3">
      {/* Keep first: a later element in a drag region would block the buttons beneath it. */}
      <h1 className="pointer-events-none absolute inset-x-24 text-center text-sm font-semibold tracking-tight text-fg">
        rip<span className="text-soft">Audio</span>
        {version && <span className="font-normal text-muted tabular-nums"> • v{version}</span>}
      </h1>
      <button type="button" className="icon-button relative" aria-label={label} title={label} onClick={onToggleSettings}>
        {settingsOpen ? <ArrowLeft size={16} /> : <Settings size={16} />}
        {updateAvailable && !settingsOpen && (
          <span aria-hidden className="absolute top-0.5 right-0.5 grid size-3 place-items-center rounded-full bg-warn text-[9px] leading-none font-bold text-zinc-950 ring-2 ring-surface">
            !
          </span>
        )}
      </button>
      <div className="flex gap-1">
        <button type="button" className="icon-button" aria-label="Minimize" onClick={api.window.minimize}>
          <Minus size={16} />
        </button>
        <button type="button" className="icon-button" aria-label="Close" onClick={api.window.close}>
          <X size={16} />
        </button>
      </div>
    </header>
  );
}

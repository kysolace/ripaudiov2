import { Minus, X } from 'lucide-react';
import { api } from '../lib/api';

const button = 'control no-drag grid size-8 place-items-center rounded-lg text-zinc-500 hover:bg-white/10 hover:text-white';

export function TitleBar() {
  return (
    <header className="drag flex items-center justify-between py-3 pr-3 pl-6">
      <h1 className="text-sm font-semibold tracking-tight text-white">
        rip<span className="text-zinc-400">Audio</span>
      </h1>
      <div className="flex gap-1">
        <button type="button" className={button} aria-label="Minimize" onClick={api.window.minimize}>
          <Minus size={16} />
        </button>
        <button type="button" className={button} aria-label="Close" onClick={api.window.close}>
          <X size={16} />
        </button>
      </div>
    </header>
  );
}

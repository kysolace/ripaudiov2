import { FolderOpen } from 'lucide-react';
import type { RipState } from '../hooks/useRip';
import { api } from '../lib/api';
import { describeStatus } from '../lib/status';

interface Props {
  state: RipState;
  error: string | null;
  onCancel(): void;
}

const link = 'control flex shrink-0 items-center gap-1 rounded-md px-1 text-muted hover:text-fg';

export function StatusBar({ state, error, onCancel }: Props) {
  const percent = state.kind === 'busy' ? state.progress.percent : state.kind === 'done' ? 100 : 0;
  const tone = error ? 'text-danger' : state.kind === 'idle' || state.kind === 'done' ? 'text-accent-ink' : 'text-soft';

  return (
    <footer className="flex h-6 items-center gap-3 text-xs">
      <span role="status" title={error ?? undefined} className={`max-w-[60%] shrink-0 truncate tabular-nums ${tone}`}>
        {error ?? describeStatus(state)}
      </span>
      <div
        role="progressbar"
        aria-label="Progress"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={percent ?? undefined}
        className="h-1 min-w-0 flex-1 overflow-hidden rounded-full bg-hover"
      >
        {percent === null ? (
          <div className="indeterminate h-full w-1/3 rounded-full bg-accent" />
        ) : (
          <div className="h-full rounded-full bg-accent transition-all duration-200 ease-out" style={{ width: `${percent}%` }} />
        )}
      </div>
      {state.kind === 'done' && (
        <button type="button" className={link} onClick={() => api.reveal(state.path)}>
          <FolderOpen size={12} /> Show file
        </button>
      )}
      {state.kind === 'busy' && state.progress.phase !== 'saving' && (
        <button type="button" className={link} onClick={onCancel}>Cancel</button>
      )}
    </footer>
  );
}

import { FolderOpen } from 'lucide-react';
import type { UpdateStatus } from '../../shared/types';
import type { RipState } from '../hooks/useRip';
import { api } from '../lib/api';
import { describeStatus } from '../lib/status';
import { UpdateButton } from './UpdateButton';

interface Props {
  state: RipState;
  error: string | null;
  update: UpdateStatus;
  onCheck(): void;
  onInstall(): void;
  onCancel(): void;
}

const link = 'control flex items-center gap-1 rounded-md px-1 text-zinc-500 hover:text-white';

export function StatusBar({ state, error, update, onCheck, onInstall, onCancel }: Props) {
  const percent = update.state === 'downloading' ? (update.percent ?? 0) : state.kind === 'busy' ? state.progress.percent : state.kind === 'done' ? 100 : 0;
  const tone = error ? 'text-red-400' : state.kind === 'idle' || state.kind === 'done' ? 'text-accent' : 'text-zinc-300';

  return (
    <footer className="flex flex-col gap-2">
      <div className="flex h-5 items-center justify-between gap-3 text-xs">
        <span role="status" className={`truncate tabular-nums ${tone}`}>
          {error ?? describeStatus(state)}
        </span>
        <span className="flex shrink-0 items-center gap-2">
          {state.kind === 'done' && (
            <button type="button" className={link} onClick={() => api.reveal(state.path)}>
              <FolderOpen size={12} /> Show file
            </button>
          )}
          {state.kind === 'busy' ? (
            state.progress.phase !== 'saving' && (
              <button type="button" className={link} onClick={onCancel}>Cancel</button>
            )
          ) : (
            <UpdateButton status={update} onCheck={onCheck} onInstall={onInstall} />
          )}
        </span>
      </div>
      <div
        role="progressbar"
        aria-label="Progress"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={percent ?? undefined}
        className="h-1 overflow-hidden rounded-full bg-white/10"
      >
        {percent === null ? (
          <div className="indeterminate h-full w-1/3 rounded-full bg-accent" />
        ) : (
          <div className="h-full rounded-full bg-accent transition-all duration-200 ease-out" style={{ width: `${percent}%` }} />
        )}
      </div>
    </footer>
  );
}

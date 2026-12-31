import type { UpdateStatus } from '../../shared/types';

interface Props {
  status: UpdateStatus;
  onCheck(): void;
  onInstall(): void;
}

const LABELS = {
  idle: 'Check for updates',
  checking: 'Checking…',
  current: 'Up to date',
  available: 'Update available',
  downloading: 'Updating…',
};

export function UpdateButton({ status, onCheck, onInstall }: Props) {
  // Development builds cannot update themselves.
  if (status.state === 'unsupported') return null;
  const available = status.state === 'available';
  return (
    <button
      type="button"
      title={status.error}
      disabled={status.state === 'checking' || status.state === 'downloading'}
      onClick={available ? onInstall : onCheck}
      className={`control rounded-md px-1 ${available ? 'text-amber-300 hover:text-amber-200' : 'text-zinc-500 hover:text-white'}`}
    >
      {LABELS[status.state]}
    </button>
  );
}

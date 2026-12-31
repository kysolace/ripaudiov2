import type { UpdateStatus } from '../../shared/types';
import type { RipState } from '../hooks/useRip';

const PHASES = { preparing: 'Reading source…', saving: 'Choose where to save', downloading: 'Downloading', converting: 'Converting' };

export function describeStatus(state: RipState): string {
  if (state.kind === 'done') return 'Saved';
  if (state.kind === 'cancelled') return 'Cancelled';
  if (state.kind === 'idle') return 'Ready';
  const { phase, percent } = state.progress;
  if (percent !== null) return `${PHASES[phase]} · ${Math.round(percent)}%`;
  return phase === 'downloading' || phase === 'converting' ? `${PHASES[phase]}…` : PHASES[phase];
}

/** Empty when there is nothing the user needs to know. */
export function describeUpdate({ state, version, error }: UpdateStatus): string {
  switch (state) {
    case 'unsupported':
      return 'Updates work in the installed app.';
    case 'checking':
      return 'Checking for updates…';
    case 'current':
      return 'Your software is up to date.';
    case 'available':
      return error ? `v${version} couldn't be installed. Try again.` : `v${version} is available.`;
    case 'error':
      return "Couldn't check for updates.";
    case 'downloading':
    case 'installing':
      return `Installing v${version}…`;
    default:
      return '';
  }
}

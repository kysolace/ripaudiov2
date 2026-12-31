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

export function describeUpdate({ state, version }: UpdateStatus): string {
  switch (state) {
    case 'unsupported':
      return 'Updates work in the installed app.';
    case 'checking':
      return 'Checking for updates…';
    case 'current':
      return 'Your software is up to date.';
    case 'available':
      return `v${version} will install when the current job finishes.`;
    case 'error':
      return version ? `v${version} couldn't be installed. Try again.` : "Couldn't check for updates.";
    default:
      return `Installing v${version}…`;
  }
}

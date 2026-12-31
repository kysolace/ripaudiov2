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

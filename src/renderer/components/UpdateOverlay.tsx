import { ArrowDownToLine, RotateCw } from 'lucide-react';
import { motion } from 'motion/react';
import { useEffect, useRef } from 'react';
import type { UpdateStatus } from '../../shared/types';

const RADIUS = 44;
const LENGTH = 2 * Math.PI * RADIUS;

/** Covers the app while a new version is downloaded and installed. */
export function UpdateOverlay({ update }: { update: UpdateStatus }) {
  const installing = update.state === 'installing';
  const percent = installing ? 100 : Math.round(update.percent ?? 0);
  const Icon = installing ? RotateCw : ArrowDownToLine;
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => ref.current?.focus(), []);

  return (
    <motion.div
      ref={ref}
      tabIndex={-1}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="absolute inset-0 z-10 flex flex-col items-center justify-center gap-6 bg-surface px-6 pb-12 outline-none"
    >
      <div
        role="progressbar"
        aria-label="Update progress"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={percent}
        className="relative grid size-28 place-items-center"
      >
        <svg viewBox="0 0 100 100" className={`absolute inset-0 -rotate-90 ${installing ? 'animate-spin' : ''}`}>
          <circle cx="50" cy="50" r={RADIUS} fill="none" strokeWidth="4" className="stroke-line" />
          <circle
            cx="50"
            cy="50"
            r={RADIUS}
            fill="none"
            strokeWidth="4"
            strokeLinecap="round"
            strokeDasharray={LENGTH}
            strokeDashoffset={LENGTH * (1 - (installing ? 0.25 : percent / 100))}
            className="stroke-accent transition-all duration-300 ease-out"
          />
        </svg>
        <motion.span key={update.state} initial={{ scale: 0.6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="flex flex-col items-center gap-1 text-fg">
          <Icon size={20} className="text-accent-ink" />
          {!installing && <span className="text-sm font-semibold tabular-nums">{percent}%</span>}
        </motion.span>
      </div>
      <div className="flex flex-col items-center gap-2 text-center" role="status">
        <h2 className="text-base font-semibold text-fg">{installing ? 'Installing update' : 'Downloading update'}</h2>
        <p className="text-xs text-muted tabular-nums">
          {installing ? 'ripAudio will restart in a few seconds.' : `Version ${update.version} is on its way.`}
        </p>
      </div>
    </motion.div>
  );
}

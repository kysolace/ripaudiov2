import { motion } from 'motion/react';
import { useId, type KeyboardEvent, type ReactNode } from 'react';

interface Props<T> {
  label: string;
  options: readonly { value: T; label: ReactNode }[];
  value: T;
  onChange(value: T): void;
  disabled?: boolean;
}

/** A radio group with a sliding highlight. Arrow keys move the selection. */
export function SegmentedControl<T extends string | number>({ label, options, value, onChange, disabled }: Props<T>) {
  const pill = useId();

  function onKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[event.key];
    if (!step) return;
    event.preventDefault();
    const current = options.findIndex((option) => option.value === value);
    const next = (current + step + options.length) % options.length;
    onChange(options[next]!.value);
    event.currentTarget.querySelectorAll('button')[next]?.focus();
  }

  return (
    <div role="radiogroup" aria-label={label} onKeyDown={onKeyDown} className="flex rounded-xl border border-white/10 bg-white/[0.02] p-1">
      {options.map((option) => {
        const selected = option.value === value;
        return (
          <button
            key={option.value}
            type="button"
            role="radio"
            aria-checked={selected}
            tabIndex={selected ? 0 : -1}
            disabled={disabled}
            onClick={() => onChange(option.value)}
            className={`control relative h-8 flex-1 rounded-lg text-xs font-medium tabular-nums ${selected ? 'text-white' : 'text-zinc-500 hover:text-zinc-300'}`}
          >
            {selected && (
              <motion.span
                layoutId={pill}
                transition={{ type: 'spring', stiffness: 500, damping: 38 }}
                className="absolute inset-0 rounded-lg bg-white/10"
              />
            )}
            <span className="relative flex items-center justify-center gap-2">{option.label}</span>
          </button>
        );
      })}
    </div>
  );
}

import { motion } from 'motion/react';

interface Props {
  label: string;
  checked: boolean;
  onChange(checked: boolean): void;
}

/** A labelled on/off setting. The whole row is clickable. */
export function Switch({ label, checked, onChange }: Props) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className="control flex w-full items-center justify-between rounded-xl border border-line bg-field px-3 py-1.5 text-xs font-medium text-fg enabled:hover:bg-field-hover"
    >
      {label}
      <span className={`flex h-5 w-9 rounded-full p-0.5 transition-colors duration-200 ${checked ? 'justify-end bg-accent' : 'justify-start bg-line-strong'}`}>
        <motion.span layout transition={{ type: 'spring', stiffness: 600, damping: 35 }} className="size-4 rounded-full bg-white shadow-sm" />
      </span>
    </button>
  );
}

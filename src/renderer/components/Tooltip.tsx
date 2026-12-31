import type { ReactNode } from 'react';

interface Props {
  label: string;
  /** Edge to line up with, so tooltips near the window border are not cut off. */
  align?: 'start' | 'center' | 'end';
  children: ReactNode;
}

const ALIGN = { start: 'left-0', center: 'left-1/2 -translate-x-1/2', end: 'right-0' };

/** A label shown under a button on hover or keyboard focus. */
export function Tooltip({ label, align = 'center', children }: Props) {
  return (
    <span className="group relative flex">
      {children}
      {/* Decorative: each button already carries its own accessible name. */}
      <span
        aria-hidden
        className={`no-drag pointer-events-none invisible absolute top-full z-20 mt-2 translate-y-1 rounded-lg border border-line bg-raised px-3 py-1.5 text-xs font-medium whitespace-nowrap text-fg opacity-0 shadow-lg shadow-black/20 transition-all duration-150 ease-out group-hover:visible group-hover:translate-y-0 group-hover:opacity-100 group-hover:delay-300 group-has-[:focus-visible]:visible group-has-[:focus-visible]:translate-y-0 group-has-[:focus-visible]:opacity-100 ${ALIGN[align]}`}
      >
        {label}
      </span>
    </span>
  );
}

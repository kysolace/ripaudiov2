import { Moon, Sun } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import type { Theme } from '../../shared/types';
import { Tooltip } from './Tooltip';

interface Props {
  theme: Theme;
  onChange(theme: Theme): void;
}

/** Title bar button that flips the theme. The tooltip names the mode a click switches to. */
export function ThemeToggle({ theme, onChange }: Props) {
  const dark = theme === 'dark';
  const Icon = dark ? Sun : Moon;
  return (
    <Tooltip label={dark ? 'Light mode' : 'Dark mode'}>
      <button
        type="button"
        className="icon-button"
        aria-label={dark ? 'Switch to light mode' : 'Switch to dark mode'}
        onClick={() => onChange(dark ? 'light' : 'dark')}
      >
        <AnimatePresence mode="wait" initial={false}>
          <motion.span
            key={theme}
            initial={{ opacity: 0, rotate: -60, scale: 0.6 }}
            animate={{ opacity: 1, rotate: 0, scale: 1 }}
            exit={{ opacity: 0, rotate: 60, scale: 0.6 }}
            transition={{ duration: 0.12 }}
            className="flex"
          >
            <Icon size={16} />
          </motion.span>
        </AnimatePresence>
      </button>
    </Tooltip>
  );
}

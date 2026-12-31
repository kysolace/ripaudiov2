import { AnimatePresence, motion } from 'motion/react';
import type { Format } from '../../shared/types';
import { SegmentedControl } from './SegmentedControl';

interface Props {
  format: Format;
  onFormat(format: Format): void;
  disabled: boolean;
}

const FORMATS = [
  { value: 'mp3', label: 'MP3' },
  { value: 'wav', label: 'WAV' },
] as const;

const HINTS: Record<Format, string> = {
  mp3: 'Lossy, smaller files',
  wav: 'Uncompressed, larger files',
};

export function OutputOptions({ format, onFormat, disabled }: Props) {
  return (
    <div className="flex flex-col gap-2">
      <SegmentedControl label="Format" options={FORMATS} value={format} onChange={onFormat} disabled={disabled} />
      <AnimatePresence mode="wait" initial={false}>
        <motion.p
          key={format}
          initial={{ opacity: 0, y: 4 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.12 }}
          className="h-4 text-center text-xs text-muted"
        >
          {HINTS[format]}
        </motion.p>
      </AnimatePresence>
    </div>
  );
}

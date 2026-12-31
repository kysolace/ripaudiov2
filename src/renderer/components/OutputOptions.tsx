import { AnimatePresence, motion } from 'motion/react';
import { BITRATES, type Bitrate, type Format } from '../../shared/types';
import { SegmentedControl } from './SegmentedControl';

interface Props {
  format: Format;
  bitrate: Bitrate;
  onFormat(format: Format): void;
  onBitrate(bitrate: Bitrate): void;
  disabled: boolean;
}

const FORMATS = [
  { value: 'mp3', label: 'MP3' },
  { value: 'wav', label: 'WAV' },
] as const;

export function OutputOptions({ format, bitrate, onFormat, onBitrate, disabled }: Props) {
  return (
    <div className="flex flex-col gap-2">
      <SegmentedControl label="Format" options={FORMATS} value={format} onChange={onFormat} disabled={disabled} />
      {/* Fixed height so switching format never makes the window jump. */}
      <div className="h-[62px]">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div key={format} initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.12 }}>
            {format === 'mp3' ? (
              <div className="flex flex-col gap-2">
                <SegmentedControl
                  label="Bitrate in kbps"
                  options={BITRATES.map((value) => ({ value, label: value }))}
                  value={bitrate}
                  onChange={onBitrate}
                  disabled={disabled}
                />
                <p className="text-center text-xs text-zinc-500">kbps · lossy, smaller files</p>
              </div>
            ) : (
              <p className="pt-4 text-center text-xs text-zinc-500">Uncompressed audio, larger files</p>
            )}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}

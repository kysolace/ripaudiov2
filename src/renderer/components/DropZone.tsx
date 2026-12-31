import { FileVideo, Upload, X } from 'lucide-react';
import { motion } from 'motion/react';
import type { MediaFile } from '../../shared/types';
import { api } from '../lib/api';

interface Props {
  file: MediaFile | null;
  onSelect(file: MediaFile | null): void;
  invalid: boolean;
  dragging: boolean;
  disabled: boolean;
}

export function DropZone({ file, onSelect, invalid, dragging, disabled }: Props) {
  async function browse() {
    const picked = await api.pickFile();
    if (picked) onSelect(picked);
  }

  const border = invalid ? 'border-red-500/70' : dragging ? 'border-accent bg-accent/5' : 'border-white/15 hover:border-white/30';
  const Icon = file ? FileVideo : Upload;

  return (
    <div className="relative">
      <button
        type="button"
        disabled={disabled}
        onClick={browse}
        className={`control flex h-12 w-full items-center gap-3 rounded-xl border border-dashed bg-white/[0.02] pr-12 pl-4 text-left hover:bg-white/[0.04] ${border}`}
      >
        <Icon size={16} className="shrink-0 text-zinc-400" />
        <motion.span
          key={file?.path ?? 'empty'}
          initial={{ opacity: 0, y: 4 }}
          animate={{ opacity: 1, y: 0 }}
          className={`truncate text-sm ${file ? 'text-zinc-200' : 'text-zinc-500'}`}
        >
          {file ? file.name : 'Drop a video file or browse'}
        </motion.span>
      </button>
      {file && !disabled && (
        <button
          type="button"
          aria-label="Remove file"
          onClick={() => onSelect(null)}
          className="control absolute top-3 right-3 grid size-6 place-items-center rounded-md text-zinc-500 hover:bg-white/10 hover:text-white"
        >
          <X size={14} />
        </button>
      )}
    </div>
  );
}

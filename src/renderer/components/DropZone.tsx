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

  const border = invalid ? 'border-danger/70' : dragging ? 'border-accent bg-accent/5' : 'border-line hover:border-line-strong';
  const Icon = file ? FileVideo : Upload;

  return (
    <div className="relative">
      <button
        type="button"
        disabled={disabled}
        onClick={browse}
        className={`control flex h-12 w-full items-center gap-3 rounded-xl border border-dashed bg-field pr-12 pl-4 text-left hover:bg-field-hover ${border}`}
      >
        <Icon size={16} className="shrink-0 text-soft" />
        <motion.span
          key={file?.path ?? 'empty'}
          initial={{ opacity: 0, y: 4 }}
          animate={{ opacity: 1, y: 0 }}
          className={`min-w-0 truncate text-sm ${file ? 'text-fg' : 'text-muted'}`}
        >
          {file ? file.name : 'Drop a video file or browse'}
        </motion.span>
      </button>
      {file && !disabled && (
        <button
          type="button"
          aria-label="Remove file"
          onClick={() => onSelect(null)}
          className="control absolute top-3 right-3 grid size-6 place-items-center rounded-md text-muted hover:bg-hover hover:text-fg"
        >
          <X size={14} />
        </button>
      )}
    </div>
  );
}

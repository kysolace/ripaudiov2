import { ClipboardPaste } from 'lucide-react';
import { api } from '../lib/api';

interface Props {
  value: string;
  onChange(value: string): void;
  invalid: boolean;
  disabled: boolean;
}

export function LinkInput({ value, onChange, invalid, disabled }: Props) {
  async function paste() {
    const text = await api.readClipboard().catch(() => '');
    if (text) onChange(text.trim());
  }

  return (
    <div
      className={`flex h-12 items-center gap-2 rounded-xl border bg-white/[0.02] pr-2 pl-4 transition-all duration-200 ease-out focus-within:bg-white/[0.04] ${invalid ? 'border-red-500/70' : 'border-white/10 focus-within:border-white/25 hover:border-white/20'}`}
    >
      <input
        type="url"
        autoFocus
        spellCheck={false}
        aria-label="Media link"
        aria-invalid={invalid}
        value={value}
        disabled={disabled}
        onChange={(event) => onChange(event.target.value)}
        placeholder="Paste a link"
        className="min-w-0 flex-1 bg-transparent text-sm text-white outline-none select-text placeholder:text-zinc-600 disabled:opacity-40"
      />
      <button
        type="button"
        aria-label="Paste from clipboard"
        title="Paste from clipboard"
        disabled={disabled}
        onClick={paste}
        className="control grid size-8 place-items-center rounded-lg text-zinc-500 hover:bg-white/10 hover:text-white"
      >
        <ClipboardPaste size={16} />
      </button>
    </div>
  );
}

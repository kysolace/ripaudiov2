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
      className={`flex h-12 items-center gap-1 rounded-xl border bg-field pr-1 pl-3 transition-all duration-200 ease-out focus-within:bg-field-hover ${invalid ? 'border-danger/70' : 'border-line focus-within:border-line-strong hover:border-line-strong'}`}
    >
      <input
        type="text"
        inputMode="url"
        autoFocus
        spellCheck={false}
        aria-label="Media link"
        aria-invalid={invalid}
        value={value}
        disabled={disabled}
        onChange={(event) => onChange(event.target.value)}
        placeholder="Paste a link from YouTube, SoundCloud, Instagram Reels or TikTok"
        className="min-w-0 flex-1 bg-transparent text-sm text-fg outline-none select-text placeholder:text-xs placeholder:text-faint disabled:opacity-40"
      />
      <button
        type="button"
        aria-label="Paste from clipboard"
        title="Paste from clipboard"
        disabled={disabled}
        onClick={paste}
        className="control grid size-7 shrink-0 place-items-center rounded-lg text-muted hover:bg-hover hover:text-fg"
      >
        <ClipboardPaste size={16} />
      </button>
    </div>
  );
}

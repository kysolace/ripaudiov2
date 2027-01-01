import { ClipboardPaste, X } from 'lucide-react';
import { motion } from 'motion/react';
import { useRef } from 'react';
import { api } from '../lib/api';

interface Props {
  value: string;
  onChange(value: string): void;
  invalid: boolean;
  disabled: boolean;
}

export function LinkInput({ value, onChange, invalid, disabled }: Props) {
  const input = useRef<HTMLInputElement>(null);
  const filled = value !== '';
  const action = filled ? 'Clear' : 'Paste from clipboard';
  const Icon = filled ? X : ClipboardPaste;

  function clear() {
    onChange('');
    input.current?.focus();
  }

  async function paste() {
    const text = await api.readClipboard().catch(() => '');
    if (text) onChange(text.trim());
    // Otherwise focus stays on the button, where Enter would clear what was just pasted.
    input.current?.focus();
  }

  return (
    <div
      className={`flex h-12 items-center gap-2 rounded-xl border bg-field pr-2 pl-4 transition-all duration-200 ease-out focus-within:bg-field-hover ${invalid ? 'border-danger/70' : 'border-line focus-within:border-line-strong hover:border-line-strong'}`}
    >
      <input
        ref={input}
        type="text"
        inputMode="url"
        autoFocus
        spellCheck={false}
        aria-label="Media link"
        aria-invalid={invalid}
        value={value}
        disabled={disabled}
        onChange={(event) => onChange(event.target.value)}
        placeholder="Paste a link"
        className="min-w-0 flex-1 bg-transparent text-sm text-fg outline-none select-text placeholder:text-faint disabled:opacity-40"
      />
      <button
        type="button"
        aria-label={action}
        title={action}
        disabled={disabled}
        onClick={filled ? clear : paste}
        className="control grid size-8 place-items-center rounded-lg text-muted hover:bg-hover hover:text-fg"
      >
        <motion.span key={action} initial={{ opacity: 0, scale: 0.6 }} animate={{ opacity: 1, scale: 1 }}>
          <Icon size={16} />
        </motion.span>
      </button>
    </div>
  );
}

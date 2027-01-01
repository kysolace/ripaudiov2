import { Info } from 'lucide-react';
import { useState, type FocusEvent } from 'react';
import type { Format } from '../../shared/types';
import { SegmentedControl } from './SegmentedControl';

interface Props {
  value: Format;
  onChange(value: Format): void;
  disabled: boolean;
  /** Shows the info icons and their tooltips. */
  showTips: boolean;
}

const FORMATS: { value: Format; name: string; tip: string; note?: string }[] = [
  {
    value: 'mp3',
    name: 'MP3',
    tip: 'Compressed, smaller file size. Ideal for everyday listening, sharing, and saving space.',
    note: 'Adjust default bitrate in settings.',
  },
  {
    value: 'wav',
    name: 'WAV',
    tip: 'Uncompressed, larger file size. Ideal for editing, recording, and high-quality audio production.',
  },
];

/** The MP3 / WAV switch, with an optional explanation of each format. */
export function FormatPicker({ value, onChange, disabled, showTips }: Props) {
  const [hovered, setHovered] = useState<Format | null>(null);
  const [keyboard, setKeyboard] = useState(false);
  // Keyboard focus is always on the selected option, so its tip follows the selection.
  const shown = showTips ? (hovered ?? (keyboard ? value : null)) : null;

  const hide = () => {
    setHovered(null);
    setKeyboard(false);
  };

  return (
    <div
      className="relative"
      onFocus={(event: FocusEvent) => setKeyboard(event.target.matches(':focus-visible'))}
      onBlur={() => setKeyboard(false)}
      onKeyDown={(event) => event.key === 'Escape' && hide()}
    >
      <SegmentedControl
        label="Format"
        value={value}
        onChange={onChange}
        disabled={disabled}
        options={FORMATS.map((format) => ({
          value: format.value,
          describedBy: showTips ? `tip-${format.value}` : undefined,
          label: (
            <>
              {format.name}
              {showTips && (
                <span
                  aria-hidden
                  className="-m-1 grid p-1 opacity-60 transition-opacity duration-150 hover:opacity-100"
                  onMouseEnter={() => setHovered(format.value)}
                  onMouseLeave={() => setHovered(null)}
                >
                  <Info size={14} />
                </span>
              )}
            </>
          ),
        }))}
      />
      {/* Spans the whole control, above it, so long text is never cut off by the window. */}
      {FORMATS.map((format) => (
        <div
          key={format.value}
          id={`tip-${format.value}`}
          role="tooltip"
          className={`pointer-events-none absolute inset-x-0 bottom-full z-20 mb-2 rounded-xl border border-line bg-raised px-4 py-3 text-center text-xs leading-relaxed text-soft shadow-lg shadow-black/20 transition-all duration-150 ease-out ${
            shown === format.value ? 'visible translate-y-0 opacity-100' : 'invisible translate-y-1 opacity-0'
          }`}
        >
          <p>{format.tip}</p>
          {format.note && <p className="mt-1 text-muted">{format.note}</p>}
          <span
            aria-hidden
            className={`absolute -bottom-1 size-2 -translate-x-1/2 rotate-45 border-r border-b border-line bg-raised ${format.value === 'mp3' ? 'left-1/4' : 'left-3/4'}`}
          />
        </div>
      ))}
    </div>
  );
}

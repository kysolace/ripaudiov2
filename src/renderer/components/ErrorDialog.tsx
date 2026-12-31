import { AnimatePresence, motion } from 'motion/react';
import { useEffect, useRef } from 'react';
import type { Failure } from '../hooks/useRip';

export function ErrorDialog({ failure, onClose }: { failure: Failure | null; onClose(): void }) {
  const ref = useRef<HTMLDialogElement>(null);

  // A native modal dialog traps focus and restores it when closed.
  useEffect(() => {
    if (failure && !ref.current?.open) ref.current?.showModal();
  }, [failure]);

  return (
    <dialog
      ref={ref}
      aria-labelledby="error-title"
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      className={`no-drag m-auto w-[calc(100%-48px)] bg-transparent p-0 text-fg backdrop:bg-black/70 ${failure ? '' : 'pointer-events-none'}`}
    >
      <AnimatePresence onExitComplete={() => ref.current?.close()}>
        {failure && (
          <motion.form
            onSubmit={(event) => {
              event.preventDefault();
              onClose();
            }}
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.97 }}
            transition={{ type: 'spring', stiffness: 500, damping: 35 }}
            className="flex flex-col gap-4 rounded-2xl border border-line bg-raised p-6"
          >
            <h2 id="error-title" className="text-sm font-semibold">{failure.message}</h2>
            {failure.details && (
              <pre className="max-h-32 overflow-auto rounded-lg bg-surface p-3 font-mono text-[11px] break-words whitespace-pre-wrap text-soft select-text">
                {failure.details}
              </pre>
            )}
            <button autoFocus type="submit" className="control h-9 self-end rounded-lg bg-hover px-4 text-xs font-medium hover:bg-line">
              Close
            </button>
          </motion.form>
        )}
      </AnimatePresence>
    </dialog>
  );
}

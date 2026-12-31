import { Link2, Video } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import type { ReactNode } from 'react';
import { DropZone } from './components/DropZone';
import { ErrorDialog } from './components/ErrorDialog';
import { LinkInput } from './components/LinkInput';
import { OutputOptions } from './components/OutputOptions';
import { SegmentedControl } from './components/SegmentedControl';
import { StatusBar } from './components/StatusBar';
import { TitleBar } from './components/TitleBar';
import { useRip } from './hooks/useRip';
import { useRipForm, type Mode } from './hooks/useRipForm';
import { useUpdate } from './hooks/useUpdate';
import { useWindowHeight } from './hooks/useWindowHeight';

const MODES: { value: Mode; label: ReactNode }[] = [
  { value: 'url', label: <><Link2 size={14} /> Link</> },
  { value: 'file', label: <><Video size={14} /> Video file</> },
];

export function App() {
  const rip = useRip();
  const update = useUpdate();
  const updating = update.status.state === 'downloading';
  const locked = rip.busy || updating;
  const form = useRipForm({ busy: locked, onEdit: rip.reset, onSubmit: rip.start });
  const ref = useWindowHeight<HTMLDivElement>();

  return (
    <div ref={ref} {...form.dropHandlers} className="mx-auto max-w-[420px] bg-zinc-950 font-sans text-zinc-100 antialiased">
      <TitleBar />
      <main className="flex flex-col gap-6 px-6 pb-6">
        <SegmentedControl label="Source" options={MODES} value={form.mode} onChange={form.setMode} disabled={locked} />
        <form onSubmit={form.submit} noValidate className="flex flex-col gap-4">
          <div className="h-12">
            <AnimatePresence mode="wait" initial={false}>
              <motion.div key={form.mode} initial={{ opacity: 0, x: 8 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -8 }} transition={{ duration: 0.12 }}>
                {form.mode === 'url' ? (
                  <LinkInput value={form.url} onChange={form.setUrl} invalid={!!form.error} disabled={locked} />
                ) : (
                  <DropZone file={form.file} onSelect={form.setFile} invalid={!!form.error} dragging={form.dragging} disabled={locked} />
                )}
              </motion.div>
            </AnimatePresence>
          </div>
          <OutputOptions format={form.format} bitrate={form.bitrate} onFormat={form.setFormat} onBitrate={form.setBitrate} disabled={locked} />
          <button type="submit" disabled={locked} className="control h-11 rounded-xl bg-accent text-sm font-semibold text-zinc-950 enabled:hover:brightness-110">
            Save as {form.format.toUpperCase()}
          </button>
        </form>
        <StatusBar
          state={rip.state}
          error={form.error}
          update={update.status}
          onCheck={update.check}
          onInstall={update.install}
          onCancel={rip.cancel}
        />
      </main>
      <ErrorDialog failure={rip.failure} onClose={rip.dismissFailure} />
    </div>
  );
}

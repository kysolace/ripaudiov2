import { Link2, Video } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useState, type ReactNode } from 'react';
import { DropZone } from './components/DropZone';
import { ErrorDialog } from './components/ErrorDialog';
import { FormatPicker } from './components/FormatPicker';
import { LinkInput } from './components/LinkInput';
import { SegmentedControl } from './components/SegmentedControl';
import { SettingsPanel } from './components/SettingsPanel';
import { StatusBar } from './components/StatusBar';
import { TitleBar } from './components/TitleBar';
import { UpdateOverlay } from './components/UpdateOverlay';
import { useRip } from './hooks/useRip';
import { useRipForm, type Mode } from './hooks/useRipForm';
import { useStoredFlag } from './hooks/useStoredFlag';
import { useTheme } from './hooks/useTheme';
import { useUpdate } from './hooks/useUpdate';
import { useWindowHeight } from './hooks/useWindowHeight';

const MODES: { value: Mode; label: ReactNode }[] = [
  { value: 'url', label: <><Link2 size={14} /> Link</> },
  { value: 'file', label: <><Video size={14} /> Video file</> },
];

export function App() {
  const rip = useRip();
  const update = useUpdate();
  const [theme, setTheme] = useTheme();
  const [showTips, setShowTips] = useStoredFlag('formatTips', true);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const locked = rip.busy || update.installing;
  const form = useRipForm({ busy: locked, onEdit: rip.reset, onSubmit: rip.start });
  const ref = useWindowHeight<HTMLDivElement>();

  return (
    <div ref={ref} {...form.dropHandlers} className="mx-auto max-w-[420px] bg-surface font-sans text-fg antialiased">
      <TitleBar
        settingsOpen={settingsOpen}
        updateAvailable={update.available}
        onToggleSettings={() => setSettingsOpen((open) => !open)}
      />
      <div className="relative grid grid-cols-1">
        {/* Stays mounted behind settings so the form and window height are kept. */}
        <main inert={settingsOpen || update.installing} className="col-start-1 row-start-1 flex min-w-0 flex-col justify-between gap-6 px-6 pt-1 pb-6">
          <SegmentedControl label="Source" options={MODES} value={form.mode} onChange={form.setMode} disabled={locked} />
          <form onSubmit={form.submit} noValidate className="flex flex-col gap-6">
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
            <FormatPicker value={form.format} onChange={form.setFormat} disabled={locked} showTips={showTips} />
            <button type="submit" disabled={locked} className="control h-12 rounded-xl bg-accent text-sm font-semibold text-zinc-950 enabled:hover:brightness-110">
              Save as {form.format.toUpperCase()}
            </button>
          </form>
          <StatusBar
            state={rip.state}
            error={form.error}
            onCancel={rip.cancel}
          />
        </main>
        <SettingsPanel
          open={settingsOpen}
          theme={theme}
          onTheme={setTheme}
          bitrate={form.bitrate}
          onBitrate={form.setBitrate}
          showTips={showTips}
          onShowTips={setShowTips}
          version={update.version}
          update={update.status}
          busy={rip.busy}
          onUpdate={update.run}
          onClose={() => setSettingsOpen(false)}
        />
        <AnimatePresence>{update.installing && <UpdateOverlay update={update.status} />}</AnimatePresence>
      </div>
      <ErrorDialog failure={rip.failure} onClose={rip.dismissFailure} />
    </div>
  );
}

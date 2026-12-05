import { Eye, Save } from 'lucide-react'
import { T } from '../../i18n/Language'

export default function SettingsActions({
  hasChanges,
  saving,
  logoSaving,
  showPreview,
  onPreview,
  onDiscard,
}) {
  const busy = saving || logoSaving
  return (
    <div className="sticky bottom-3 z-20 flex flex-col gap-3 rounded-2xl border border-primary-700 bg-white p-4 shadow-lg lg:flex-row lg:items-center lg:justify-between">
      <div>
        <p className="text-sm font-semibold text-primary" role="status">
          <T>{busy ? 'Saving…' : hasChanges ? 'Unsaved changes' : 'Settings up to date'}</T>
        </p>
        <p className="mt-1 text-xs text-primary-300">
          <T>Changes across all tabs are saved together.</T>
        </p>
      </div>
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          disabled={busy}
          aria-expanded={showPreview}
          onClick={onPreview}
          className="inline-flex items-center justify-center gap-2 rounded-xl border border-primary-700 px-4 py-3 text-sm font-semibold text-primary disabled:opacity-50"
        >
          <Eye size={16} />
          <T>{showPreview ? 'Hide preview' : 'Live preview'}</T>
        </button>
        <button
          type="button"
          disabled={!hasChanges || busy}
          onClick={onDiscard}
          className="rounded-xl border border-primary-700 px-4 py-3 text-sm font-semibold text-primary disabled:opacity-50"
        >
          <T>Discard changes</T>
        </button>
        <button
          type="submit"
          disabled={!hasChanges || busy}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-primary px-5 py-3 text-sm font-semibold text-white disabled:opacity-50"
        >
          <Save size={16} />
          <T>{busy ? 'Saving…' : 'Save all changes'}</T>
        </button>
      </div>
    </div>
  )
}

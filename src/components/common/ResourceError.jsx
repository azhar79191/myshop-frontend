import { T } from '../../i18n/Language'

export default function ResourceError({
  message = 'Could not load this content. Check your connection and try again.',
  onRetry,
  loading = false,
}) {
  return (
    <div
      className="my-4 flex flex-wrap items-center justify-center gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-center"
      role="alert"
    >
      <p className="text-sm leading-6 text-red-800">
        <T>{message}</T>
      </p>
      <button
        type="button"
        className="btn-secondary"
        onClick={onRetry}
        disabled={loading || !onRetry}
      >
        <T>{loading ? 'Retrying…' : 'Retry'}</T>
      </button>
    </div>
  )
}

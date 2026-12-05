export default function ErrorAlert({ message, onDismiss }) {
  if (!message) return null;

  return (
    <div
      role="alert"
      className="flex items-start justify-between gap-3 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
    >
      <div className="flex items-start gap-2.5">
        <span className="mt-0.5 font-semibold text-red-600" aria-hidden="true">
          !
        </span>
        <p>{message}</p>
      </div>
      {onDismiss && (
        <button
          type="button"
          onClick={onDismiss}
          className="text-red-500 hover:text-red-700 font-medium"
          aria-label="Dismiss error"
        >
          ✕
        </button>
      )}
    </div>
  );
}

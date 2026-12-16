interface ErrorAlertProps {
  error: string | null;
  status?: number | null;
  onDismiss?: () => void;
}

export default function ErrorAlert({
  error,
  status,
  onDismiss,
}: ErrorAlertProps) {
  if (!error) return null;

  return (
    <div
      role="alert"
      className="mb-4 rounded-lg bg-red-50 p-4 text-red-700"
      style={{
        display: "flex",
        justifyContent: "space-between",
        alignItems: "flex-start",
        gap: "12px",
      }}
    >
      <div>
        <p>{error}</p>
        {status !== undefined && status !== null && (
          <small>Status: {status}</small>
        )}
      </div>
      {onDismiss && (
        <button
          type="button"
          onClick={onDismiss}
          aria-label="Tutup pesan error"
        >
          Tutup
        </button>
      )}
    </div>
  );
}

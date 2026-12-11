export function State({
  loading,
  error,
  empty,
  onRetry,
}: {
  loading?: boolean;
  error?: string | null;
  empty?: string | null;
  onRetry?: () => void;
}) {
  if (!loading && !error && !empty) return null;
  return (
    <div className="page-state" role="status">
      <p>{loading ? "Loading…" : error || empty}</p>
      {error && onRetry && (
        <button type="button" onClick={onRetry}>
          Try again
        </button>
      )}
    </div>
  );
}

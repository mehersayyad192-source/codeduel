// Error message with an optional retry button. role="alert" announces it at once.
export default function ErrorBox({ message, onRetry, retryLabel = "Try again" }) {
  return (
    <div className="error-box" role="alert">
      <p className="error-text">{message}</p>
      {onRetry && (
        <button className="btn btn-ghost error-retry" onClick={onRetry}>
          {retryLabel}
        </button>
      )}
    </div>
  );
}
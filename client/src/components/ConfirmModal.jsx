import { useEffect } from "react";

// Props: title, message, confirmLabel, busy, error, onConfirm, onCancel
function ConfirmModal({
  title,
  message,
  confirmLabel = "Confirm",
  busy = false,
  error = "",
  onConfirm,
  onCancel,
}) {
  // Escape closes the dialog, and the page behind it stops scrolling
  useEffect(() => {
    function handleKey(event) {
      if (event.key === "Escape") onCancel();
    }

    document.addEventListener("keydown", handleKey);
    document.body.classList.add("modal-open");

    return () => {
      document.removeEventListener("keydown", handleKey);
      document.body.classList.remove("modal-open");
    };
  }, [onCancel]);

  return (
    <>
      <div className="modal-backdrop fade show"></div>
      <div
        className="modal fade show d-block"
        tabIndex="-1"
        role="dialog"
        aria-modal="true"
        aria-labelledby="confirmTitle"
        onClick={onCancel}
      >
        <div className="modal-dialog modal-dialog-centered" onClick={(e) => e.stopPropagation()}>
          <div className="modal-content">
            <div className="modal-header">
              <h2 className="modal-title h5" id="confirmTitle">
                {title}
              </h2>
            </div>
            <div className="modal-body">
              <p className="mb-0">{message}</p>
              {error && (
                <div className="alert alert-danger mt-3 mb-0" role="alert">
                  {error}
                </div>
              )}
            </div>
            <div className="modal-footer">
              <button
                type="button"
                className="btn btn-outline-primary"
                onClick={onCancel}
                disabled={busy}
              >
                Cancel
              </button>
              <button type="button" className="btn btn-danger" onClick={onConfirm} disabled={busy}>
                {busy ? "Deleting..." : confirmLabel}
              </button>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

export default ConfirmModal;
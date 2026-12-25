import React from "react";
import "./modal.css";

interface ModalProps {
  /** Whether the modal is open */
  open: boolean;
  /** Title of the modal */
  title: string;
  /** Main content */
  children: React.ReactNode;
  /** Confirm button label */
  confirmLabel?: string;
  /** Cancel button label */
  cancelLabel?: string;
  /** Called on confirm */
  onConfirm?: () => void;
  /** Called on cancel */
  onCancel?: () => void;
}

export function Modal({
  open,
  title,
  children,
  confirmLabel = "OK",
  cancelLabel = "Cancel",
  onConfirm,
  onCancel,
}: ModalProps) {
  if (!open) return null;

  return (
    <div className="modal-backdrop" aria-modal="true" aria-labelledby="modal-title">
      <div className="modal-content" role="dialog" aria-label="Modal">
        <div className="modal-header">
          <h3 id="modal-title" className="modal-title">
            {title}
          </h3>
          <button
            type="button"
            className="modal-close"
            aria-label="Close modal"
            onClick={onCancel}
          >
            &times;
          </button>
        </div>
        <div className="modal-body">{children}</div>
        <div className="modal-footer">
          <button
            type="button"
            className="btn btn-secondary"
            onClick={onCancel}
          >
            {cancelLabel}
          </button>
          {onConfirm && (
            <button
              type="button"
              className="btn btn-primary"
              onClick={onConfirm}
            >
              {confirmLabel}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
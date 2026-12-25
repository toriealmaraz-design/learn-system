import React from "react";
import "./toast.css";

/** Simple toast display - rendered via ToastProvider at app root */
export function ToastProvider({ children }: { children: React.ReactNode }) {
  // State for toasts is managed externally; this provider just renders the container
  return (
    <div className="toast-container">
      {children}
    </div>
  );
}

/** Show a transient toast message */
export function useToast() {
  const [toasts, setToasts] = React.useState<{ id: string; message: string; type: string }[]>([]);

  const show = (message: string, type: "success" | "error" | "info" = "info", duration = 3000) => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2)}`;
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => setToasts((prev) => prev.filter((t) => t.id !== id)), duration);
    return id;
  };

  const dismiss = (id: string) => setToasts((prev) => prev.filter((t) => t.id !== id));

  return { show, dismiss, toasts };
}
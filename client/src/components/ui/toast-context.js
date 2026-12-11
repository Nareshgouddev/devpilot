import { createContext, useContext } from "react";

export const ToastContext = createContext(null);

/**
 * useToast().show({ title, description, variant })
 * variant: "info" | "success" | "error"
 *
 * Kept apart from <ToastProvider> so that file only exports components,
 * which is what React Fast Refresh needs to hot-reload it cleanly.
 */
export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error("useToast must be used inside <ToastProvider>");
  return ctx;
}

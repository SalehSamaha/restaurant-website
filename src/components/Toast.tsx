import { useApp } from "../context/AppContext";
import { CheckCircle, XCircle, Info } from "lucide-react";

export default function Toast() {
  const { toasts } = useApp();

  return (
    <div
      className="fixed bottom-6 right-6 left-6 sm:left-auto z-[9999] flex flex-col gap-2 items-end pointer-events-none"
      role="status"
      aria-live="polite"
    >
      {toasts.map((toast) => {
        const Icon =
          toast.type === "error" ? XCircle : toast.type === "info" ? Info : CheckCircle;
        const bgClass =
          toast.type === "error"
            ? "bg-red-600"
            : toast.type === "info"
            ? "bg-blue-600"
            : "bg-green-600";
        return (
          <div
            key={toast.id}
            className={`toast-in pointer-events-auto ${bgClass} text-kaffix-cream px-5 py-3 rounded-2xl shadow-2xl border border-white/10 font-bold text-sm flex items-center gap-2 max-w-md`}
          >
            <Icon aria-hidden="true" className="w-5 h-5 text-kaffix-gold flex-shrink-0" />
            <span>{toast.message}</span>
          </div>
        );
      })}
    </div>
  );
}

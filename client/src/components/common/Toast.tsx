import { CheckCircle2, XCircle, AlertTriangle, Info, X } from "lucide-react";

export type ToastType = "success" | "error" | "warning" | "info";

export interface ToastItem {
  id: string;
  message: string;
  type: ToastType;
}

interface ToastProps {
  toast: ToastItem;
  onDismiss: (id: string) => void;
}

const toastStyles = {
  success: {
    icon: CheckCircle2,
    color: "text-emerald-400",
    background: "border-emerald-500/20",
  },
  error: {
    icon: XCircle,
    color: "text-red-400",
    background: "border-red-500/20",
  },
  warning: {
    icon: AlertTriangle,
    color: "text-amber-400",
    background: "border-amber-500/20",
  },
  info: {
    icon: Info,
    color: "text-blue-400",
    background: "border-blue-500/20",
  },
};

const Toast = ({ toast, onDismiss }: ToastProps) => {
  const style = toastStyles[toast.type];
  const Icon = style.icon;

  return (
    <div
      role="status"
      className={`flex w-full items-start gap-3 rounded-xl border bg-[#18181b] p-4 shadow-xl ${style.background}`}
    >
      <Icon size={19} className={`mt-0.5 shrink-0 ${style.color}`} />

      <p className="flex-1 text-sm leading-5 text-zinc-200">{toast.message}</p>

      <button
        type="button"
        aria-label="Dismiss notification"
        onClick={() => onDismiss(toast.id)}
        className="text-zinc-500 hover:text-white"
      >
        <X size={16} />
      </button>
    </div>
  );
};

export default Toast;

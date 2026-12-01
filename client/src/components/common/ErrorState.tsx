import { AlertCircle, RefreshCw } from "lucide-react";

interface ErrorStateProps {
  title?: string;
  description?: string;
  onRetry?: () => void;
}

const ErrorState = ({
  title = "Something went wrong",
  description = "We couldn't load this information. Please try again.",
  onRetry,
}: ErrorStateProps) => {
  return (
    <div className="flex min-h-[260px] flex-col items-center justify-center rounded-2xl border border-red-500/20 bg-red-500/[0.03] px-6 py-10 text-center">
      <div className="rounded-2xl bg-red-500/10 p-4 text-red-400">
        <AlertCircle size={26} />
      </div>

      <h3 className="mt-5 text-base font-semibold text-white">{title}</h3>

      <p className="mt-2 max-w-sm text-sm leading-6 text-zinc-500">
        {description}
      </p>

      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="mt-5 flex items-center gap-2 rounded-xl border border-zinc-700 px-4 py-2.5 text-sm text-white transition hover:bg-zinc-800"
        >
          <RefreshCw size={15} />
          Try again
        </button>
      )}
    </div>
  );
};

export default ErrorState;

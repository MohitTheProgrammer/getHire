import { LoaderCircle } from "lucide-react";

interface LoadingSpinnerProps {
  label?: string;
  size?: "sm" | "md" | "lg";
  fullScreen?: boolean;
}

const spinnerSizes = {
  sm: 16,
  md: 24,
  lg: 36,
};

const LoadingSpinner = ({
  label = "Loading...",
  size = "md",
  fullScreen = false,
}: LoadingSpinnerProps) => {
  const content = (
    <div className="flex flex-col items-center justify-center gap-3">
      <LoaderCircle
        size={spinnerSizes[size]}
        className="animate-spin text-violet-400"
      />

      {label && (
        <p className="text-sm text-zinc-500">{label}</p>
      )}
    </div>
  );

  if (fullScreen) {
    return (
      <div className="fixed inset-0 z-[150] flex items-center justify-center bg-[#09090b]">
        {content}
      </div>
    );
  }

  return (
    <div className="flex min-h-[180px] items-center justify-center">
      {content}
    </div>
  );
};

export default LoadingSpinner;

import { useLocation } from "react-router-dom";
import {
  Construction,
  Sparkles,
} from "lucide-react";

const descriptions: Record<string, string> = {
  "/candidates": "Manage applicants, review profiles and track candidate progress.",
  "/jobs": "Create job openings and manage your recruitment requirements.",
  "/interviews": "Schedule interviews and coordinate with your hiring team.",
  "/analytics": "Understand your recruitment performance through actionable insights.",
  "/settings": "Manage your workspace preferences and account settings.",
  "/help": "Find answers and get assistance with HireFlow.",
};

export default function PlaceholderPage() {
  const location = useLocation();

  const name =
    location.pathname.split("/").pop()?.replace(/^\w/, (c) => c.toUpperCase()) ||
    "Workspace";

  return (
    <div className="flex min-h-[65vh] items-center justify-center">
      <div className="max-w-md text-center">
        <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-2xl border border-violet-500/20 bg-violet-500/10">
          <Construction size={28} className="text-violet-400" />
        </div>

        <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-violet-500/20 bg-violet-500/5 px-3 py-1 text-xs text-violet-400">
          <Sparkles size={13} />
          Coming soon
        </div>

        <h1 className="text-3xl font-bold text-white">
          {name}
        </h1>

        <p className="mt-3 text-sm leading-relaxed text-zinc-400">
          {descriptions[location.pathname] ||
            "This section is currently under development."}
        </p>
      </div>
    </div>
  );
}


import {
  Search,
  Bell,
  Menu,
  Plus,
  ChevronRight,
} from "lucide-react";
import { useLocation } from "react-router-dom";

interface TopbarProps {
  onMenuClick: () => void;
}

const pageNames: Record<string, string> = {
  "/": "Overview",
  "/candidates": "Candidates",
  "/jobs": "Jobs",
  "/interviews": "Interviews",
  "/analytics": "Analytics",
  "/settings": "Settings",
  "/help": "Help & Support",
};

export default function Topbar({ onMenuClick }: TopbarProps) {
  const location = useLocation();
  const currentPage = pageNames[location.pathname] || "Workspace";

  return (
    <header className="sticky top-0 z-30 flex h-[72px] items-center justify-between border-b border-zinc-800 bg-[#09090b]/90 px-4 backdrop-blur-xl sm:px-6 lg:px-8">
      <div className="flex items-center gap-3">
        <button
          onClick={onMenuClick}
          className="rounded-lg p-2 text-zinc-400 hover:bg-zinc-800 hover:text-white lg:hidden"
        >
          <Menu size={21} />
        </button>

        <div className="flex items-center gap-2 text-sm">
          <span className="hidden text-zinc-500 sm:block">
            Workspace
          </span>
          <ChevronRight size={15} className="hidden text-zinc-600 sm:block" />
          <span className="font-medium text-zinc-200">
            {currentPage}
          </span>
        </div>
      </div>

      <div className="flex items-center gap-2 sm:gap-4">
        <button className="hidden items-center gap-3 rounded-lg border border-zinc-800 bg-zinc-900/70 px-3 py-2 text-xs text-zinc-500 transition hover:border-zinc-700 sm:flex">
          <Search size={15} />
          Search anything...
          <kbd className="rounded border border-zinc-700 px-1.5 py-0.5 text-[10px]">
            Ctrl K
          </kbd>
        </button>

        <button className="rounded-lg p-2 text-zinc-400 transition hover:bg-zinc-800 hover:text-white sm:hidden">
          <Search size={19} />
        </button>

        <button className="relative rounded-lg p-2 text-zinc-400 transition hover:bg-zinc-800 hover:text-white">
          <Bell size={19} />
          <span className="absolute right-2 top-2 h-2 w-2 rounded-full border-2 border-[#09090b] bg-violet-500" />
        </button>

        <div className="mx-1 hidden h-7 w-px bg-zinc-800 sm:block" />

        <button className="flex items-center gap-2 rounded-lg bg-violet-600 px-3 py-2 text-xs font-semibold text-white shadow-lg shadow-violet-600/10 transition hover:bg-violet-500 sm:px-4 sm:py-2.5">
          <Plus size={16} />
          <span className="hidden sm:inline">Post a job</span>
        </button>
      </div>
    </header>
  );
}

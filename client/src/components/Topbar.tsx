import GlobalSearch from "./common/GlobalSearch";
import NotificationPanel from "./common/NotificationPanel";
import ProfileMenu from "./common/ProfileMenu";

import { useLocation } from "react-router-dom";
import { Menu } from "lucide-react";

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
    <header className="sticky top-0 z-30 flex h-[72px] items-center justify-between border-b border-[var(--border)] bg-[var(--background)]/90 px-4 backdrop-blur-xl transition-colors duration-200 sm:px-6 lg:px-8">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onMenuClick}
          aria-label="Open navigation"
          className="rounded-lg p-2 text-[var(--text-secondary)] transition hover:bg-[var(--surface-hover)] hover:text-[var(--text-primary)] lg:hidden"
        >
          <Menu size={20} />
        </button>

        <h1 className="text-sm font-semibold text-[var(--text-primary)] sm:text-base">
          {currentPage}
        </h1>
      </div>

      <div className="flex items-center gap-3">
        <div className="hidden md:block">
          <GlobalSearch />
        </div>

        <NotificationPanel />

        <ProfileMenu />
      </div>
    </header>
  );
}

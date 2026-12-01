import GlobalSearch from "./common/GlobalSearch";
import NotificationPanel from "./common/NotificationPanel";
import ProfileMenu from "./common/ProfileMenu";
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
        <div className="flex items-center gap-3">
          <div className="hidden md:block">
            <GlobalSearch />
          </div>

          <NotificationPanel />

          <ProfileMenu />
        </div>
      </div>
    </header>
  );
}

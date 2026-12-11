import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { User, Settings, CircleHelp, LogOut, ChevronDown } from "lucide-react";

import { useAuth } from "../../context/AuthContext";

const ProfileMenu = () => {
  const [open, setOpen] = useState(false);

  const navigate = useNavigate();
  const { user, logout } = useAuth();

  const goTo = (path: string) => {
    setOpen(false);
    navigate(path);
  };

  const handleSignOut = () => {
    logout();
    setOpen(false);
    navigate("/login", { replace: true });
  };

  const initials =
    user?.name
      ?.trim()
      .split(/\s+/)
      .map((part) => part[0])
      .slice(0, 2)
      .join("")
      .toUpperCase() || "U";

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setOpen((previous) => !previous)}
        aria-expanded={open}
        aria-label="Open profile menu"
        className="flex items-center gap-2 rounded-xl p-1.5 transition hover:bg-[var(--surface-hover)]"
      >
        <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-violet-500/15 text-sm font-semibold text-violet-500">
          {initials}
        </div>

        <div className="hidden text-left lg:block">
          <p className="text-sm font-medium text-[var(--text-primary)]">
            {user?.name || "User"}
          </p>
          <p className="text-[11px] text-[var(--text-muted)]">
            {user?.jobTitle || user?.role || "Recruiter"}
          </p>
        </div>

        <ChevronDown
          size={15}
          className={`hidden text-[var(--text-muted)] transition lg:block ${
            open ? "rotate-180" : ""
          }`}
        />
      </button>

      {open && (
        <>
          <button
            type="button"
            aria-label="Close profile menu"
            className="fixed inset-0 z-40 cursor-default"
            onClick={() => setOpen(false)}
          />

          <div className="absolute right-0 top-full z-50 mt-3 w-64 overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface)] shadow-2xl">
            <div className="border-b border-[var(--border)] p-4">
              <p className="font-medium text-[var(--text-primary)]">
                {user?.name || "User"}
              </p>
              <p className="mt-1 text-xs text-[var(--text-muted)]">
                {user?.email}
              </p>
              <span className="mt-3 inline-block rounded-full bg-violet-500/10 px-2.5 py-1 text-[10px] text-violet-500">
                {user?.company || "Workspace"}
              </span>
            </div>

            <div className="space-y-1 p-2">
              <button
                type="button"
                onClick={() => goTo("/settings")}
                className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-[var(--text-secondary)] hover:bg-[var(--surface-hover)] hover:text-[var(--text-primary)]"
              >
                <User size={16} />
                My profile
              </button>

              <button
                type="button"
                onClick={() => goTo("/settings")}
                className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-[var(--text-secondary)] hover:bg-[var(--surface-hover)] hover:text-[var(--text-primary)]"
              >
                <Settings size={16} />
                Settings
              </button>

              <button
                type="button"
                onClick={() => goTo("/help")}
                className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-[var(--text-secondary)] hover:bg-[var(--surface-hover)] hover:text-[var(--text-primary)]"
              >
                <CircleHelp size={16} />
                Help & Support
              </button>
            </div>

            <div className="border-t border-[var(--border)] p-2">
              <button
                type="button"
                onClick={handleSignOut}
                className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-red-500 hover:bg-red-500/10"
              >
                <LogOut size={16} />
                Sign out
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default ProfileMenu;

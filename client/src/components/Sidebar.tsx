import { NavLink } from "react-router-dom";
import {
  LayoutDashboard,
  Users,
  BriefcaseBusiness,
  CalendarDays,
  ChartNoAxesCombined,
  Settings,
  HelpCircle,
  Workflow,
  X,
  Sparkles,
  ChevronDown,
} from "lucide-react";

import { useAuth } from "../context/AuthContext";

interface SidebarProps {
  open: boolean;
  onClose: () => void;
}

const navigation = [
  {
    title: "WORKSPACE",
    items: [
      { name: "Overview", path: "/", icon: LayoutDashboard },
      { name: "Candidates", path: "/candidates", icon: Users },
      { name: "Jobs", path: "/jobs", icon: BriefcaseBusiness },
      { name: "Interviews", path: "/interviews", icon: CalendarDays },
      { name: "Analytics", path: "/analytics", icon: ChartNoAxesCombined },
    ],
  },
  {
    title: "PREFERENCES",
    items: [
      { name: "Settings", path: "/settings", icon: Settings },
      { name: "Help & Support", path: "/help", icon: HelpCircle },
    ],
  },
];

export default function Sidebar({ open, onClose }: SidebarProps) {
  const { user } = useAuth();

  const initials =
    user?.name
      ?.trim()
      .split(/\s+/)
      .map((part) => part[0])
      .join("")
      .slice(0, 2)
      .toUpperCase() || "U";

  return (
    <>
      {open && (
        <div
          className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm lg:hidden"
          onClick={onClose}
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-[260px] flex-col border-r border-[var(--border)] bg-[var(--surface)] transition-transform duration-300 lg:static lg:translate-x-0 ${
          open ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        {/* Brand */}
        <div className="flex h-[72px] items-center justify-between border-b border-[var(--border)] px-6">
          <NavLink to="/" onClick={onClose} className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-violet-600 shadow-lg shadow-violet-600/20">
              <Workflow size={21} className="text-white" />
            </div>

            <div>
              <h1 className="text-lg font-bold tracking-tight text-[var(--text-primary)]">
                getHire
              </h1>
              <p className="text-[10px] font-medium tracking-[2px] text-[var(--text-muted)]">
                RECRUITMENT OS
              </p>
            </div>
          </NavLink>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close sidebar"
            className="text-[var(--text-muted)] transition hover:text-[var(--text-primary)] lg:hidden"
          >
            <X size={20} />
          </button>
        </div>

        {/* Workspace selector */}
        <div className="px-4 pt-6">
          <button
            type="button"
            className="flex w-full items-center gap-3 rounded-xl border border-[var(--border)] bg-[var(--background)] p-3 text-left transition hover:bg-[var(--surface-hover)]"
          >
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-gradient-to-br from-indigo-500 to-violet-700 text-sm font-bold text-white">
              {user?.company?.trim()?.[0]?.toUpperCase() || "C"}
            </div>

            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold text-[var(--text-primary)]">
                {user?.company || "Your workspace"}
              </p>
              <p className="text-xs text-[var(--text-muted)]">
                {user?.role === "admin"
                  ? "Admin workspace"
                  : "Recruiter workspace"}
              </p>
            </div>

            <ChevronDown size={16} className="text-[var(--text-muted)]" />
          </button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 space-y-8 overflow-y-auto px-4 py-7">
          {navigation.map((group) => (
            <div key={group.title}>
              <p className="mb-3 px-3 text-[10px] font-semibold tracking-[1.5px] text-[var(--text-muted)]">
                {group.title}
              </p>

              <div className="space-y-1">
                {group.items.map((item) => {
                  const Icon = item.icon;

                  return (
                    <NavLink
                      key={item.path}
                      to={item.path}
                      end={item.path === "/"}
                      onClick={onClose}
                      className={({ isActive }) =>
                        `group flex items-center gap-3 rounded-lg px-3 py-2.5 text-[13px] font-medium transition-all ${
                          isActive
                            ? "bg-violet-500/10 text-violet-500"
                            : "text-[var(--text-secondary)] hover:bg-[var(--surface-hover)] hover:text-[var(--text-primary)]"
                        }`
                      }
                    >
                      <Icon size={18} />
                      {item.name}
                    </NavLink>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>

        {/* Upgrade card */}
        <div className="mx-4 mb-5 rounded-xl border border-violet-500/20 bg-gradient-to-br from-violet-500/10 to-indigo-500/5 p-4">
          <div className="mb-3 flex items-center gap-2 text-violet-500">
            <Sparkles size={16} />
            <span className="text-xs font-semibold">getHire AI</span>
          </div>

          <p className="mb-3 text-xs leading-relaxed text-[var(--text-secondary)]">
            Discover smarter hiring with AI-powered candidate screening.
          </p>

          <button
            type="button"
            className="w-full rounded-lg bg-violet-600 py-2 text-xs font-semibold text-white transition hover:bg-violet-500"
          >
            Explore AI features
          </button>
        </div>

        {/* Profile */}
        <div className="border-t border-[var(--border)] p-4">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-violet-500 to-indigo-600 text-sm font-semibold text-white">
              {initials}
            </div>

            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold text-[var(--text-primary)]">
                {user?.name || "User"}
              </p>
              <p className="truncate text-xs text-[var(--text-muted)]">
                {user?.jobTitle || user?.role || "Account"}
              </p>
            </div>

            <NavLink
              to="/settings"
              onClick={onClose}
              aria-label="Open settings"
              className="text-[var(--text-muted)] transition hover:text-violet-500"
            >
              <Settings size={17} />
            </NavLink>
          </div>
        </div>
      </aside>
    </>
  );
}

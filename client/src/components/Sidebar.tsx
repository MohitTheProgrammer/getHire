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
  return (
    <>
      {open && (
        <div
          className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm lg:hidden"
          onClick={onClose}
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-[260px] flex-col border-r border-zinc-800 bg-[#0e0e11] transition-transform duration-300 lg:static lg:translate-x-0 ${
          open ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        {/* Brand */}
        <div className="flex h-[72px] items-center justify-between border-b border-zinc-800 px-6">
          <NavLink to="/" onClick={onClose} className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-violet-600 shadow-lg shadow-violet-600/20">
              <Workflow size={21} className="text-white" />
            </div>

            <div>
              <h1 className="text-lg font-bold tracking-tight text-white">
                getHire
              </h1>
              <p className="text-[10px] font-medium tracking-[2px] text-zinc-500">
                RECRUITMENT OS
              </p>
            </div>
          </NavLink>

          <button
            onClick={onClose}
            className="text-zinc-500 hover:text-white lg:hidden"
          >
            <X size={20} />
          </button>
        </div>

        {/* Workspace selector */}
        <div className="px-4 pt-6">
          <button className="flex w-full items-center gap-3 rounded-xl border border-zinc-800 bg-zinc-900/70 p-3 text-left transition hover:bg-zinc-800">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-gradient-to-br from-indigo-500 to-violet-700 text-sm font-bold">
              A
            </div>

            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold text-zinc-200">
                Acme Corporation
              </p>
              <p className="text-xs text-zinc-500">Free workspace</p>
            </div>

            <ChevronDown size={16} className="text-zinc-500" />
          </button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 space-y-8 overflow-y-auto px-4 py-7">
          {navigation.map((group) => (
            <div key={group.title}>
              <p className="mb-3 px-3 text-[10px] font-semibold tracking-[1.5px] text-zinc-500">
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
                            ? "bg-violet-500/10 text-violet-400"
                            : "text-zinc-400 hover:bg-zinc-800/70 hover:text-zinc-100"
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
          <div className="mb-3 flex items-center gap-2 text-violet-400">
            <Sparkles size={16} />
            <span className="text-xs font-semibold">getHire AI</span>
          </div>

          <p className="mb-3 text-xs leading-relaxed text-zinc-400">
            Discover smarter hiring with AI-powered candidate screening.
          </p>

          <button className="w-full rounded-lg bg-violet-600 py-2 text-xs font-semibold text-white transition hover:bg-violet-500">
            Explore AI features
          </button>
        </div>

        {/* Profile */}
        <div className="border-t border-zinc-800 p-4">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-violet-500 to-indigo-600 text-sm font-semibold text-white">
              M
            </div>

            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold text-zinc-200">
                Mohit
              </p>
              <p className="truncate text-xs text-zinc-500">Admin account</p>
            </div>

            <Settings size={17} className="text-zinc-500" />
          </div>
        </div>
      </aside>
    </>
  );
}

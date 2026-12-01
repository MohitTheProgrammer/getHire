import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  User,
  Settings,
  CircleHelp,
  LogOut,
  ChevronDown,
} from "lucide-react";

const ProfileMenu = () => {
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();

  const profile = {
    name: "Alex Morgan",
    email: "alex@company.com",
    role: "Recruitment Manager",
  };

  const goTo = (path: string) => {
    setOpen(false);
    navigate(path);
  };

  const handleSignOut = () => {
    setOpen(false);

    const confirmed = window.confirm(
      "Sign out is a demo action. Authentication has not been connected yet. Continue?"
    );

    if (confirmed) {
      window.alert(
        "There is no active authentication session to sign out from yet."
      );
    }
  };

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setOpen((previous) => !previous)}
        aria-expanded={open}
        className="flex items-center gap-2 rounded-xl p-1.5 transition hover:bg-zinc-800"
      >
        <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-violet-500/20 text-sm font-semibold text-violet-300">
          AM
        </div>

        <div className="hidden text-left lg:block">
          <p className="text-sm font-medium text-white">
            {profile.name}
          </p>
          <p className="text-[11px] text-zinc-500">
            {profile.role}
          </p>
        </div>

        <ChevronDown
          size={15}
          className={`hidden text-zinc-500 transition lg:block ${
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

          <div className="absolute right-0 top-full z-50 mt-3 w-64 overflow-hidden rounded-2xl border border-zinc-800 bg-[#151518] shadow-2xl">
            <div className="border-b border-zinc-800 p-4">
              <p className="font-medium text-white">{profile.name}</p>
              <p className="mt-1 text-xs text-zinc-500">
                {profile.email}
              </p>
              <span className="mt-3 inline-block rounded-full bg-violet-500/10 px-2.5 py-1 text-[10px] text-violet-400">
                {profile.role}
              </span>
            </div>

            <div className="space-y-1 p-2">
              <button
                type="button"
                onClick={() => goTo("/settings")}
                className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-zinc-300 hover:bg-zinc-800 hover:text-white"
              >
                <User size={16} />
                My profile
              </button>

              <button
                type="button"
                onClick={() => goTo("/settings")}
                className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-zinc-300 hover:bg-zinc-800 hover:text-white"
              >
                <Settings size={16} />
                Settings
              </button>

              <button
                type="button"
                onClick={() => goTo("/help")}
                className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-zinc-300 hover:bg-zinc-800 hover:text-white"
              >
                <CircleHelp size={16} />
                Help & Support
              </button>
            </div>

            <div className="border-t border-zinc-800 p-2">
              <button
                type="button"
                onClick={handleSignOut}
                className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-red-400 hover:bg-red-500/10"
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
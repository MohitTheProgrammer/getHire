import { useState, type FormEvent } from "react";
import {
  User,
  Building2,
  Bell,
  SlidersHorizontal,
  ShieldCheck,
  Save,
  Camera,
} from "lucide-react";

type SettingsTab =
  | "profile"
  | "company"
  | "preferences"
  | "notifications"
  | "security";

const tabs = [
  { id: "profile", label: "My Profile", icon: User },
  { id: "company", label: "Company", icon: Building2 },
  { id: "preferences", label: "Preferences", icon: SlidersHorizontal },
  { id: "notifications", label: "Notifications", icon: Bell },
  { id: "security", label: "Security", icon: ShieldCheck },
] as const;

const inputClass =
  "mt-2 w-full rounded-xl border border-zinc-700 bg-zinc-900 px-4 py-3 text-sm text-white outline-none transition placeholder:text-zinc-600 focus:border-violet-500";

const Settings = () => {
  const [activeTab, setActiveTab] = useState<SettingsTab>("profile");
  const [saved, setSaved] = useState(false);

  const [profile, setProfile] = useState({
    name: "Alex Morgan",
    email: "alex@company.com",
    phone: "+91 98765 43210",
    role: "Recruitment Manager",
  });

  const [company, setCompany] = useState({
    name: "Acme Technologies",
    website: "https://example.com",
    industry: "Information Technology",
    size: "11-50 employees",
    location: "New Delhi, India",
  });

  const [preferences, setPreferences] = useState({
    language: "English",
    timezone: "Asia/Kolkata",
    dateFormat: "DD/MM/YYYY",
    theme: "Dark",
  });

  const [notifications, setNotifications] = useState({
    newApplications: true,
    interviewReminders: true,
    candidateUpdates: true,
    productUpdates: false,
    emailNotifications: true,
  });

  const [passwords, setPasswords] = useState({
    current: "",
    next: "",
    confirm: "",
  });

  const handleSave = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (activeTab === "security" && passwords.next !== passwords.confirm) {
      alert("New password and confirmation do not match.");
      return;
    }

    if (
      activeTab === "security" &&
      passwords.next.length > 0 &&
      passwords.next.length < 8
    ) {
      alert("Your new password must contain at least 8 characters.");
      return;
    }

    setSaved(true);
    window.setTimeout(() => setSaved(false), 3000);
  };

  const updateProfile = (field: keyof typeof profile, value: string) => {
    setProfile((previous) => ({ ...previous, [field]: value }));
  };

  const updateCompany = (field: keyof typeof company, value: string) => {
    setCompany((previous) => ({ ...previous, [field]: value }));
  };

  const updatePreference = (field: keyof typeof preferences, value: string) => {
    setPreferences((previous) => ({ ...previous, [field]: value }));
  };

  const toggleNotification = (field: keyof typeof notifications) => {
    setNotifications((previous) => ({
      ...previous,
      [field]: !previous[field],
    }));
  };

  const renderField = (
    label: string,
    value: string,
    onChange: (value: string) => void,
    type = "text",
  ) => (
    <label className="block text-sm text-zinc-400">
      {label}
      <input
        className={inputClass}
        type={type}
        value={value}
        onChange={(event) => onChange(event.target.value)}
      />
    </label>
  );

  const renderSelect = (
    label: string,
    value: string,
    options: string[],
    onChange: (value: string) => void,
  ) => (
    <label className="block text-sm text-zinc-400">
      {label}
      <select
        className={inputClass}
        value={value}
        onChange={(event) => onChange(event.target.value)}
      >
        {options.map((option) => (
          <option key={option} value={option}>
            {option}
          </option>
        ))}
      </select>
    </label>
  );

  const renderToggle = (
    label: string,
    description: string,
    checked: boolean,
    onChange: () => void,
  ) => (
    <div className="flex items-center justify-between gap-4 border-b border-zinc-800 py-4 last:border-0">
      <div>
        <p className="text-sm font-medium text-white">{label}</p>
        <p className="mt-1 text-xs text-zinc-500">{description}</p>
      </div>

      <button
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={onChange}
        className={`relative h-6 w-11 shrink-0 rounded-full transition ${
          checked ? "bg-violet-600" : "bg-zinc-700"
        }`}
      >
        <span
          className={`absolute top-1 h-4 w-4 rounded-full bg-white transition ${
            checked ? "left-6" : "left-1"
          }`}
        />
      </button>
    </div>
  );

  return (
    <div className="space-y-6 pb-10">
      <div>
        <h1 className="text-2xl font-semibold text-white">Settings</h1>
        <p className="mt-2 text-sm text-zinc-500">
          Manage your account, company, and application preferences.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-[240px_1fr]">
        <aside className="h-fit rounded-2xl border border-zinc-800 bg-[#111114] p-3">
          <p className="px-3 py-2 text-xs font-semibold uppercase tracking-wider text-zinc-500">
            Account settings
          </p>

          <nav className="space-y-1">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              const active = activeTab === tab.id;

              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left text-sm transition ${
                    active
                      ? "bg-violet-500/10 text-violet-300"
                      : "text-zinc-400 hover:bg-zinc-800 hover:text-white"
                  }`}
                >
                  <Icon size={17} />
                  {tab.label}
                </button>
              );
            })}
          </nav>
        </aside>

        <form
          onSubmit={handleSave}
          className="rounded-2xl border border-zinc-800 bg-[#111114] p-5 sm:p-7"
        >
          {activeTab === "profile" && (
            <div className="space-y-6">
              <div>
                <h2 className="text-lg font-semibold text-white">My Profile</h2>
                <p className="mt-1 text-sm text-zinc-500">
                  Update your personal account information.
                </p>
              </div>

              <div className="flex items-center gap-4">
                <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-violet-500/15 text-xl font-semibold text-violet-300">
                  {profile.name
                    .split(" ")
                    .map((part) => part[0])
                    .join("")
                    .slice(0, 2)}
                </div>
                <div>
                  <p className="font-medium text-white">{profile.name}</p>
                  <p className="mt-1 text-xs text-zinc-500">Profile avatar</p>
                  <p className="mt-1 flex items-center gap-1 text-xs text-violet-400">
                    <Camera size={12} />
                    Avatar upload coming with backend integration
                  </p>
                </div>
              </div>

              <div className="grid gap-5 sm:grid-cols-2">
                {renderField("Full name", profile.name, (v) =>
                  updateProfile("name", v),
                )}
                {renderField(
                  "Email address",
                  profile.email,
                  (v) => updateProfile("email", v),
                  "email",
                )}
                {renderField(
                  "Phone number",
                  profile.phone,
                  (v) => updateProfile("phone", v),
                  "tel",
                )}
                {renderField("Job title", profile.role, (v) =>
                  updateProfile("role", v),
                )}
              </div>
            </div>
          )}

          {activeTab === "company" && (
            <div className="space-y-6">
              <div>
                <h2 className="text-lg font-semibold text-white">Company</h2>
                <p className="mt-1 text-sm text-zinc-500">
                  Manage your organization's information.
                </p>
              </div>

              <div className="grid gap-5 sm:grid-cols-2">
                {renderField("Company name", company.name, (v) =>
                  updateCompany("name", v),
                )}
                {renderField(
                  "Website",
                  company.website,
                  (v) => updateCompany("website", v),
                  "url",
                )}
                {renderField("Industry", company.industry, (v) =>
                  updateCompany("industry", v),
                )}
                {renderSelect(
                  "Company size",
                  company.size,
                  [
                    "1-10 employees",
                    "11-50 employees",
                    "51-200 employees",
                    "201-500 employees",
                    "500+ employees",
                  ],
                  (v) => updateCompany("size", v),
                )}
                {renderField("Location", company.location, (v) =>
                  updateCompany("location", v),
                )}
              </div>
            </div>
          )}

          {activeTab === "preferences" && (
            <div className="space-y-6">
              <div>
                <h2 className="text-lg font-semibold text-white">
                  Preferences
                </h2>
                <p className="mt-1 text-sm text-zinc-500">
                  Customize how getHire works for you.
                </p>
              </div>

              <div className="grid gap-5 sm:grid-cols-2">
                {renderSelect(
                  "Language",
                  preferences.language,
                  ["English", "Hindi"],
                  (v) => updatePreference("language", v),
                )}
                {renderSelect(
                  "Timezone",
                  preferences.timezone,
                  ["Asia/Kolkata", "UTC", "Europe/London", "America/New_York"],
                  (v) => updatePreference("timezone", v),
                )}
                {renderSelect(
                  "Date format",
                  preferences.dateFormat,
                  ["DD/MM/YYYY", "MM/DD/YYYY", "YYYY-MM-DD"],
                  (v) => updatePreference("dateFormat", v),
                )}
                {renderSelect(
                  "Appearance",
                  preferences.theme,
                  ["Dark", "Light", "System"],
                  (v) => updatePreference("theme", v),
                )}
              </div>
            </div>
          )}

          {activeTab === "notifications" && (
            <div>
              <h2 className="text-lg font-semibold text-white">
                Notifications
              </h2>
              <p className="mt-1 text-sm text-zinc-500">
                Choose which updates you want to receive.
              </p>

              <div className="mt-5">
                {renderToggle(
                  "New applications",
                  "When someone applies for a job.",
                  notifications.newApplications,
                  () => toggleNotification("newApplications"),
                )}
                {renderToggle(
                  "Interview reminders",
                  "Reminders about upcoming interviews.",
                  notifications.interviewReminders,
                  () => toggleNotification("interviewReminders"),
                )}
                {renderToggle(
                  "Candidate updates",
                  "When a candidate's status changes.",
                  notifications.candidateUpdates,
                  () => toggleNotification("candidateUpdates"),
                )}
                {renderToggle(
                  "Product updates",
                  "News about new getHire features.",
                  notifications.productUpdates,
                  () => toggleNotification("productUpdates"),
                )}
                {renderToggle(
                  "Email notifications",
                  "Receive notifications through email.",
                  notifications.emailNotifications,
                  () => toggleNotification("emailNotifications"),
                )}
              </div>
            </div>
          )}

          {activeTab === "security" && (
            <div className="space-y-6">
              <div>
                <h2 className="text-lg font-semibold text-white">Security</h2>
                <p className="mt-1 text-sm text-zinc-500">
                  Manage your password and account security.
                </p>
              </div>

              <div className="space-y-5">
                {renderField(
                  "Current password",
                  passwords.current,
                  (v) => setPasswords((p) => ({ ...p, current: v })),
                  "password",
                )}
                {renderField(
                  "New password",
                  passwords.next,
                  (v) => setPasswords((p) => ({ ...p, next: v })),
                  "password",
                )}
                {renderField(
                  "Confirm new password",
                  passwords.confirm,
                  (v) => setPasswords((p) => ({ ...p, confirm: v })),
                  "password",
                )}
              </div>

              <p className="text-xs text-amber-400">
                Password changes are a frontend demonstration only. Real
                password updates require authenticated backend APIs.
              </p>
            </div>
          )}

          <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-zinc-800 pt-5">
            <p className="text-xs text-emerald-400">
              {saved ? "Changes saved in this session." : ""}
            </p>

            <button
              type="submit"
              className="flex items-center gap-2 rounded-xl bg-violet-600 px-5 py-3 text-sm font-medium text-white transition hover:bg-violet-500"
            >
              <Save size={16} />
              Save changes
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default Settings;

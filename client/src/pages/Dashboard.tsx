
import {
  Users,
  BriefcaseBusiness,
  CalendarDays,
  UserCheck,
  ArrowUpRight,
  ArrowDownRight,
  Plus,
  MoreHorizontal,
  Clock,
  CircleCheck,
  ArrowRight,
} from "lucide-react";

const stats = [
  {
    title: "Total Candidates",
    value: "2,840",
    change: "+12.8%",
    positive: true,
    icon: Users,
    color: "text-blue-400",
    bg: "bg-blue-500/10",
  },
  {
    title: "Active Jobs",
    value: "24",
    change: "+4.2%",
    positive: true,
    icon: BriefcaseBusiness,
    color: "text-violet-400",
    bg: "bg-violet-500/10",
  },
  {
    title: "Interviews",
    value: "86",
    change: "+8.4%",
    positive: true,
    icon: CalendarDays,
    color: "text-amber-400",
    bg: "bg-amber-500/10",
  },
  {
    title: "Hired Candidates",
    value: "18",
    change: "-2.1%",
    positive: false,
    icon: UserCheck,
    color: "text-emerald-400",
    bg: "bg-emerald-500/10",
  },
];

const candidates = [
  {
    name: "Alex Morgan",
    role: "Senior Frontend Developer",
    email: "alex.morgan@email.com",
    status: "Interview",
    initials: "AM",
    color: "bg-blue-500/20 text-blue-400",
  },
  {
    name: "Sarah Wilson",
    role: "Product Designer",
    email: "sarah.w@email.com",
    status: "Shortlisted",
    initials: "SW",
    color: "bg-pink-500/20 text-pink-400",
  },
  {
    name: "James Cooper",
    role: "Backend Developer",
    email: "james.c@email.com",
    status: "Applied",
    initials: "JC",
    color: "bg-amber-500/20 text-amber-400",
  },
  {
    name: "Emily Parker",
    role: "UI/UX Designer",
    email: "emily.p@email.com",
    status: "Hired",
    initials: "EP",
    color: "bg-emerald-500/20 text-emerald-400",
  },
];

const jobs = [
  {
    title: "Senior React Developer",
    department: "Engineering",
    applicants: 128,
    type: "Full-time",
  },
  {
    title: "Product Designer",
    department: "Design",
    applicants: 86,
    type: "Remote",
  },
  {
    title: "Backend Engineer",
    department: "Engineering",
    applicants: 64,
    type: "Full-time",
  },
];

function StatCard({ item }: { item: (typeof stats)[number] }) {
  const Icon = item.icon;
  const ChangeIcon = item.positive ? ArrowUpRight : ArrowDownRight;

  return (
    <div className="rounded-xl border border-zinc-800 bg-[#111114] p-5 transition hover:border-zinc-700">
      <div className="flex items-center justify-between">
        <p className="text-sm text-zinc-400">{item.title}</p>
        <div className={`rounded-lg p-2.5 ${item.bg} ${item.color}`}>
          <Icon size={19} />
        </div>
      </div>

      <div className="mt-5 flex items-end justify-between gap-2">
        <h3 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">
          {item.value}
        </h3>

        <span
          className={`mb-1 flex items-center gap-1 text-xs font-medium ${
            item.positive ? "text-emerald-400" : "text-red-400"
          }`}
        >
          <ChangeIcon size={14} />
          {item.change}
        </span>
      </div>

      <p className="mt-2 text-xs text-zinc-500">
        Compared to last month
      </p>
    </div>
  );
}

export default function Dashboard() {
  return (
    <div className="space-y-8">
      {/* Welcome */}
      <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="mb-2 text-sm text-zinc-500">
            Tuesday, November 25, 2026
          </p>

          <h1 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">
            Good morning, Mohit
            <span className="ml-2">👋</span>
          </h1>

          <p className="mt-2 text-sm text-zinc-400">
            Here's what's happening with your recruitment today.
          </p>
        </div>

        <button className="flex w-fit items-center gap-2 rounded-lg bg-violet-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-violet-500">
          <Plus size={17} />
          Create new job
        </button>
      </section>

      {/* Stats */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((item) => (
          <StatCard key={item.title} item={item} />
        ))}
      </section>

      {/* Main dashboard */}
      <section className="grid grid-cols-1 gap-5 xl:grid-cols-3">
        {/* Hiring overview */}
        <div className="rounded-xl border border-zinc-800 bg-[#111114] p-5 xl:col-span-2">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-semibold text-white">
                Hiring overview
              </h2>
              <p className="mt-1 text-xs text-zinc-500">
                Recruitment pipeline performance
              </p>
            </div>

            <button className="rounded-lg border border-zinc-800 px-3 py-2 text-xs text-zinc-400 hover:bg-zinc-800">
              Last 30 days
            </button>
          </div>

          <div className="mt-8 space-y-6">
            {[
              { name: "Applied", count: 420, percent: 100, color: "bg-blue-500" },
              { name: "Screening", count: 280, percent: 67, color: "bg-violet-500" },
              { name: "Interview", count: 160, percent: 38, color: "bg-amber-500" },
              { name: "Offer", count: 65, percent: 15, color: "bg-pink-500" },
              { name: "Hired", count: 32, percent: 8, color: "bg-emerald-500" },
            ].map((stage) => (
              <div key={stage.name}>
                <div className="mb-2 flex items-center justify-between text-sm">
                  <span className="text-zinc-300">{stage.name}</span>
                  <span className="text-zinc-500">
                    {stage.count}
                  </span>
                </div>

                <div className="h-2 overflow-hidden rounded-full bg-zinc-800">
                  <div
                    className={`h-full rounded-full ${stage.color} transition-all`}
                    style={{ width: `${stage.percent}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Quick activity */}
        <div className="rounded-xl border border-zinc-800 bg-[#111114] p-5">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-semibold text-white">
                Recent activity
              </h2>
              <p className="mt-1 text-xs text-zinc-500">
                Latest recruitment updates
              </p>
            </div>
            <MoreHorizontal size={20} className="text-zinc-500" />
          </div>

          <div className="mt-6 space-y-6">
            {[
              {
                title: "New application received",
                detail: "Alex Morgan applied for Frontend Developer",
                time: "10 minutes ago",
                icon: Users,
                color: "text-blue-400 bg-blue-500/10",
              },
              {
                title: "Interview scheduled",
                detail: "Sarah Wilson · Product Designer",
                time: "1 hour ago",
                icon: CalendarDays,
                color: "text-amber-400 bg-amber-500/10",
              },
              {
                title: "Candidate hired",
                detail: "Emily Parker · UI/UX Designer",
                time: "3 hours ago",
                icon: CircleCheck,
                color: "text-emerald-400 bg-emerald-500/10",
              },
            ].map((activity) => {
              const Icon = activity.icon;

              return (
                <div key={activity.title} className="flex gap-3">
                  <div className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${activity.color}`}>
                    <Icon size={17} />
                  </div>

                  <div className="min-w-0">
                    <p className="text-sm font-medium text-zinc-200">
                      {activity.title}
                    </p>
                    <p className="mt-1 text-xs leading-relaxed text-zinc-500">
                      {activity.detail}
                    </p>
                    <p className="mt-2 flex items-center gap-1 text-[11px] text-zinc-600">
                      <Clock size={12} />
                      {activity.time}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Candidates and Jobs */}
      <section className="grid grid-cols-1 gap-5 xl:grid-cols-2">
        <div className="overflow-hidden rounded-xl border border-zinc-800 bg-[#111114]">
          <div className="flex items-center justify-between border-b border-zinc-800 p-5">
            <div>
              <h2 className="font-semibold text-white">
                Recent candidates
              </h2>
              <p className="mt-1 text-xs text-zinc-500">
                Latest applications
              </p>
            </div>

            <button className="flex items-center gap-1 text-xs font-medium text-violet-400 hover:text-violet-300">
              View all <ArrowRight size={14} />
            </button>
          </div>

          <div className="divide-y divide-zinc-800/80">
            {candidates.map((candidate) => (
              <div
                key={candidate.email}
                className="flex items-center justify-between gap-3 p-4 transition hover:bg-zinc-900/60"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-xs font-semibold ${candidate.color}`}>
                    {candidate.initials}
                  </div>

                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-zinc-200">
                      {candidate.name}
                    </p>
                    <p className="truncate text-xs text-zinc-500">
                      {candidate.role}
                    </p>
                  </div>
                </div>

                <span className="shrink-0 rounded-full border border-zinc-700 px-2.5 py-1 text-[10px] text-zinc-400">
                  {candidate.status}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="overflow-hidden rounded-xl border border-zinc-800 bg-[#111114]">
          <div className="flex items-center justify-between border-b border-zinc-800 p-5">
            <div>
              <h2 className="font-semibold text-white">
                Active job openings
              </h2>
              <p className="mt-1 text-xs text-zinc-500">
                Your current opportunities
              </p>
            </div>

            <button className="flex items-center gap-1 text-xs font-medium text-violet-400 hover:text-violet-300">
              View all <ArrowRight size={14} />
            </button>
          </div>

          <div className="divide-y divide-zinc-800/80">
            {jobs.map((job) => (
              <div
                key={job.title}
                className="flex items-center justify-between gap-3 p-5 transition hover:bg-zinc-900/60"
              >
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium text-zinc-200">
                    {job.title}
                  </p>
                  <p className="mt-2 text-xs text-zinc-500">
                    {job.department} · {job.type}
                  </p>
                </div>

                <div className="shrink-0 text-right">
                  <p className="text-lg font-semibold text-white">
                    {job.applicants}
                  </p>
                  <p className="text-[10px] text-zinc-500">
                    Applicants
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}

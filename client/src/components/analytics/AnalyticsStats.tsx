import {
  Users,
  BriefcaseBusiness,
  UserCheck,
  CalendarDays,
} from "lucide-react";

interface AnalyticsStatsProps {
  totalCandidates: number;
  activeJobs: number;
  hires: number;
  scheduledInterviews: number;
}

const AnalyticsStats = ({
  totalCandidates,
  activeJobs,
  hires,
  scheduledInterviews,
}: AnalyticsStatsProps) => {
  const stats = [
    {
      label: "Total Candidates",
      value: totalCandidates,
      icon: Users,
      description: "All applications",
    },
    {
      label: "Active Jobs",
      value: activeJobs,
      icon: BriefcaseBusiness,
      description: "Currently hiring",
    },
    {
      label: "Successful Hires",
      value: hires,
      icon: UserCheck,
      description: "Candidates hired",
    },
    {
      label: "Scheduled Interviews",
      value: scheduledInterviews,
      icon: CalendarDays,
      description: "Upcoming interviews",
    },
  ];

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {stats.map((stat) => {
        const Icon = stat.icon;

        return (
          <div
            key={stat.label}
            className="rounded-2xl border border-zinc-800 bg-[#111114] p-5"
          >
            <div className="flex items-center justify-between">
              <p className="text-sm text-zinc-400">{stat.label}</p>

              <div className="rounded-xl bg-violet-500/10 p-2.5">
                <Icon size={19} className="text-violet-400" />
              </div>
            </div>

            <h3 className="mt-5 text-3xl font-semibold text-white">
              {stat.value}
            </h3>

            <p className="mt-2 text-xs text-zinc-500">
              {stat.description}
            </p>
          </div>
        );
      })}
    </div>
  );
};

export default AnalyticsStats;
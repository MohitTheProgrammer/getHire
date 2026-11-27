import {
    BriefcaseBusiness,
    CircleCheck,
    FileEdit,
    Radio
} from "lucide-react";

import type { Job } from "../../types/job";

interface Props {
  jobs: Job[];
}

export default function JobStats({ jobs }: Props) {
  const stats = [
    {
      label: "Total jobs",
      value: jobs.length,
      icon: BriefcaseBusiness,
      color: "text-blue-400",
      bg: "bg-blue-500/10",
    },
    {
      label: "Active jobs",
      value: jobs.filter((j) => j.status === "Active").length,
      icon: Radio,
      color: "text-emerald-400",
      bg: "bg-emerald-500/10",
    },
    {
      label: "Draft jobs",
      value: jobs.filter((j) => j.status === "Draft").length,
      icon: FileEdit,
      color: "text-amber-400",
      bg: "bg-amber-500/10",
    },
    {
      label: "Closed jobs",
      value: jobs.filter((j) => j.status === "Closed").length,
      icon: CircleCheck,
      color: "text-violet-400",
      bg: "bg-violet-500/10",
    },
  ];

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {stats.map((stat) => {
        const Icon = stat.icon;

        return (
          <div
            key={stat.label}
            className="rounded-xl border border-zinc-800 bg-[#111114] p-5 transition hover:border-zinc-700"
          >
            <div className="flex items-center justify-between">
              <p className="text-sm text-zinc-400">{stat.label}</p>

              <div className={`rounded-lg p-2.5 ${stat.bg} ${stat.color}`}>
                <Icon size={19} />
              </div>
            </div>

            <h3 className="mt-5 text-3xl font-bold text-white">{stat.value}</h3>

            <p className="mt-2 text-xs text-zinc-500">Current workspace</p>
          </div>
        );
      })}
    </div>
  );
}

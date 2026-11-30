
import {
  CalendarDays,
  Clock,
  CircleCheck,
  XCircle,
} from "lucide-react";

import type { Interview } from "../../types/interview";

interface Props {
  interviews: Interview[];
}

export default function InterviewStats({ interviews }: Props) {
  const stats = [
    {
      label: "Total interviews",
      value: interviews.length,
      icon: CalendarDays,
      color: "text-blue-400",
      bg: "bg-blue-500/10",
    },
    {
      label: "Scheduled",
      value: interviews.filter(i => i.status === "Scheduled").length,
      icon: Clock,
      color: "text-violet-400",
      bg: "bg-violet-500/10",
    },
    {
      label: "Completed",
      value: interviews.filter(i => i.status === "Completed").length,
      icon: CircleCheck,
      color: "text-emerald-400",
      bg: "bg-emerald-500/10",
    },
    {
      label: "Cancelled",
      value: interviews.filter(i => i.status === "Cancelled").length,
      icon: XCircle,
      color: "text-red-400",
      bg: "bg-red-500/10",
    },
  ];

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {stats.map(stat => {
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

            <h3 className="mt-5 text-3xl font-bold text-white">
              {stat.value}
            </h3>

            <p className="mt-2 text-xs text-zinc-500">
              Current workspace
            </p>
          </div>
        );
      })}
    </div>
  );
}

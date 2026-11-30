import {
    ChevronLeft,
    ChevronRight,
    Clock
} from "lucide-react";
import React from "react";

import type { Interview } from "../../types/interview";

interface Props {
  interviews: Interview[];
  onSelect: (interview: Interview) => void;
}

export default function InterviewCalendar({ interviews, onSelect }: Props) {
  const [weekOffset, setWeekOffset] = React.useState(0);

  const weekStart = new Date();
  weekStart.setHours(0, 0, 0, 0);
  weekStart.setDate(weekStart.getDate() - weekStart.getDay() + weekOffset * 7);

  const days = Array.from({ length: 7 }, (_, index) => {
    const date = new Date(weekStart);
    date.setDate(weekStart.getDate() + index);
    return date;
  });

  const formatDate = (date: Date) => {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
  };

  const monthLabel = weekStart.toLocaleDateString("en-IN", {
    month: "long",
    year: "numeric",
  });

  return (
    <div className="overflow-hidden rounded-xl border border-zinc-800 bg-[#111114]">
      <div className="flex flex-col justify-between gap-3 border-b border-zinc-800 p-5 sm:flex-row sm:items-center">
        <div>
          <h2 className="font-semibold text-white">Interview calendar</h2>
          <p className="mt-1 text-xs text-zinc-500">
            Your weekly interview schedule
          </p>
        </div>

        <div className="flex items-center justify-between gap-3 sm:justify-end">
          <span className="text-sm font-medium text-zinc-300">
            {monthLabel}
          </span>

          <div className="flex gap-1">
            <button
              onClick={() => setWeekOffset((value) => value - 1)}
              className="rounded-lg border border-zinc-800 p-2 text-zinc-400 hover:bg-zinc-800"
            >
              <ChevronLeft size={17} />
            </button>

            <button
              onClick={() => setWeekOffset(0)}
              className="rounded-lg border border-zinc-800 px-3 text-xs text-zinc-300 hover:bg-zinc-800"
            >
              Today
            </button>

            <button
              onClick={() => setWeekOffset((value) => value + 1)}
              className="rounded-lg border border-zinc-800 p-2 text-zinc-400 hover:bg-zinc-800"
            >
              <ChevronRight size={17} />
            </button>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 divide-y divide-zinc-800 sm:grid-cols-2 sm:divide-y-0 lg:grid-cols-7">
        {days.map((day) => {
          const dateKey = formatDate(day);

          const dayInterviews = interviews
            .filter((item) => item.date === dateKey)
            .sort((a, b) => a.time.localeCompare(b.time));

          const isToday = formatDate(new Date()) === dateKey;

          return (
            <div
              key={dateKey}
              className="min-h-[230px] border-zinc-800 sm:border-r lg:border-b-0"
            >
              <div className="border-b border-zinc-800 p-3 text-center">
                <p className="text-[10px] font-medium uppercase tracking-wider text-zinc-500">
                  {day.toLocaleDateString("en-IN", { weekday: "short" })}
                </p>

                <p
                  className={`mx-auto mt-2 flex h-8 w-8 items-center justify-center rounded-full text-sm font-semibold ${
                    isToday ? "bg-violet-600 text-white" : "text-zinc-300"
                  }`}
                >
                  {day.getDate()}
                </p>
              </div>

              <div className="space-y-2 p-2">
                {dayInterviews.map((interview) => (
                  <button
                    key={interview.id}
                    onClick={() => onSelect(interview)}
                    className={`w-full rounded-lg border p-2 text-left transition hover:brightness-125 ${
                      interview.status === "Cancelled"
                        ? "border-red-500/20 bg-red-500/5"
                        : interview.status === "Completed"
                          ? "border-emerald-500/20 bg-emerald-500/5"
                          : "border-violet-500/20 bg-violet-500/10"
                    }`}
                  >
                    <p className="truncate text-[11px] font-semibold text-zinc-200">
                      {interview.candidateName}
                    </p>

                    <p className="mt-1 flex items-center gap-1 text-[10px] text-zinc-400">
                      <Clock size={11} />
                      {interview.time}
                    </p>

                    <p className="mt-1 truncate text-[10px] text-zinc-500">
                      {interview.round}
                    </p>
                  </button>
                ))}

                {dayInterviews.length === 0 && (
                  <p className="py-5 text-center text-[10px] text-zinc-700">
                    No interviews
                  </p>
                )}
              </div>
            </div>
          );
        })}
      </div>

      <div className="flex items-center gap-4 border-t border-zinc-800 px-4 py-3">
        <span className="flex items-center gap-2 text-[10px] text-zinc-500">
          <span className="h-2 w-2 rounded-full bg-violet-400" />
          Scheduled
        </span>
        <span className="flex items-center gap-2 text-[10px] text-zinc-500">
          <span className="h-2 w-2 rounded-full bg-emerald-400" />
          Completed
        </span>
        <span className="flex items-center gap-2 text-[10px] text-zinc-500">
          <span className="h-2 w-2 rounded-full bg-red-400" />
          Cancelled
        </span>
      </div>
    </div>
  );
}

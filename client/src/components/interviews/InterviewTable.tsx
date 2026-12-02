import { CalendarDays, Clock, MoreHorizontal, Star } from "lucide-react";

import type { Interview, InterviewStatus } from "../../types/interview";
import EmptyState from "../common/EmptyState";

interface Props {
  interviews: Interview[];
  onSelect: (interview: Interview) => void;
  onStatusChange: (id: string, status: InterviewStatus) => void;
}

const statusStyles: Record<InterviewStatus, string> = {
  Scheduled: "border-violet-500/20 bg-violet-500/10 text-violet-400",
  Completed: "border-emerald-500/20 bg-emerald-500/10 text-emerald-400",
  Cancelled: "border-red-500/20 bg-red-500/10 text-red-400",
};

export default function InterviewTable({
  interviews,
  onSelect,
  onStatusChange,
}: Props) {
  if (interviews.length === 0) {
    return (
      <EmptyState
        title="No interviews found"
        description="Try adjusting your filters or schedule an interview."
      />
    );
  }

  return (
    <div className="overflow-hidden rounded-xl border border-zinc-800 bg-[#111114]">
      <div className="flex items-center justify-between border-b border-zinc-800 px-5 py-4">
        <div>
          <h2 className="font-semibold text-white">All interviews</h2>
          <p className="mt-1 text-xs text-zinc-500">
            Manage your interview schedule and feedback.
          </p>
        </div>

        <span className="rounded-full border border-zinc-700 px-3 py-1 text-xs text-zinc-400">
          {interviews.length} interviews
        </span>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[900px] text-left">
          <thead>
            <tr className="border-b border-zinc-800 bg-zinc-900/40">
              {[
                "CANDIDATE",
                "JOB POSITION",
                "INTERVIEW ROUND",
                "SCHEDULE",
                "INTERVIEWER",
                "STATUS",
                "RATING",
                "",
              ].map((heading) => (
                <th
                  key={heading}
                  className="px-5 py-4 text-[10px] font-semibold tracking-wider text-zinc-500"
                >
                  {heading}
                </th>
              ))}
            </tr>
          </thead>

          <tbody className="divide-y divide-zinc-800/80">
            {interviews.map((interview) => (
              <tr
                key={interview.id}
                onClick={() => onSelect(interview)}
                className="cursor-pointer transition hover:bg-zinc-900/60"
              >
                <td className="px-5 py-4">
                  <p className="text-sm font-medium text-zinc-200">
                    {interview.candidateName}
                  </p>
                  <p className="mt-1 text-xs text-zinc-500">
                    {interview.candidateEmail}
                  </p>
                </td>

                <td className="px-5 py-4 text-sm text-zinc-300">
                  {interview.jobTitle}
                </td>

                <td className="px-5 py-4">
                  <span className="rounded-md border border-zinc-700 bg-zinc-900 px-2.5 py-1.5 text-xs text-zinc-300">
                    {interview.round}
                  </span>
                </td>

                <td className="px-5 py-4">
                  <p className="flex items-center gap-2 text-xs text-zinc-300">
                    <CalendarDays size={14} className="text-zinc-500" />
                    {new Date(`${interview.date}T00:00:00`).toLocaleDateString(
                      "en-IN",
                      { day: "2-digit", month: "short" },
                    )}
                  </p>

                  <p className="mt-1 flex items-center gap-2 text-xs text-zinc-500">
                    <Clock size={13} />
                    {interview.time}
                  </p>
                </td>

                <td className="px-5 py-4 text-sm text-zinc-300">
                  {interview.interviewer}
                </td>

                <td className="px-5 py-4" onClick={(e) => e.stopPropagation()}>
                  <select
                    value={interview.status}
                    onChange={(e) =>
                      onStatusChange(
                        interview.id,
                        e.target.value as InterviewStatus,
                      )
                    }
                    className={`rounded-full border bg-[#111114] px-2.5 py-1.5 text-[11px] font-medium outline-none ${statusStyles[interview.status]}`}
                  >
                    <option value="Scheduled">Scheduled</option>
                    <option value="Completed">Completed</option>
                    <option value="Cancelled">Cancelled</option>
                  </select>
                </td>

                <td className="px-5 py-4">
                  {interview.rating ? (
                    <span className="flex items-center gap-1 text-sm text-amber-400">
                      <Star size={14} fill="currentColor" />
                      {interview.rating}/5
                    </span>
                  ) : (
                    <span className="text-xs text-zinc-600">Pending</span>
                  )}
                </td>

                <td className="px-5 py-4">
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onSelect(interview);
                    }}
                    className="rounded-lg p-2 text-zinc-500 hover:bg-zinc-800 hover:text-white"
                  >
                    <MoreHorizontal size={18} />
                  </button>
                </td>
              </tr>
            ))}

            {interviews.length === 0 && (
              <tr>
                <td colSpan={8} className="px-5 py-16 text-center">
                  <CalendarDays size={25} className="mx-auto text-zinc-600" />
                  <p className="mt-3 text-sm font-medium text-zinc-300">
                    No interviews found
                  </p>
                  <p className="mt-1 text-xs text-zinc-500">
                    Try changing your filters.
                  </p>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

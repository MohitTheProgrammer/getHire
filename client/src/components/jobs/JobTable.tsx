import { useState } from "react";
import {
  MoreHorizontal,
  MapPin,
  Users,
  BriefcaseBusiness,
  Pencil,
  Trash2,
  Power,
} from "lucide-react";

import type { Job, JobStatus } from "../../types/job";
import EmptyState from "../common/EmptyState";

interface Props {
  jobs: Job[];
  onEdit: (job: Job) => void;
  onStatusChange: (id: string, status: JobStatus) => void;
  onDelete: (id: string) => void;
}

const statusStyles: Record<JobStatus, string> = {
  Active: "border-emerald-500/20 bg-emerald-500/10 text-emerald-400",
  Draft: "border-amber-500/20 bg-amber-500/10 text-amber-400",
  Closed: "border-zinc-700 bg-zinc-800 text-zinc-400",
};

export default function JobTable({
  jobs,
  onEdit,
  onStatusChange,
  onDelete,
}: Props) {
  const [menuId, setMenuId] = useState<string | null>(null);

  if (jobs.length === 0) {
    return (
      <EmptyState
        title="No jobs found"
        description="Try adjusting your filters or create a new job opening."
      />
    );
  }

  const formatSalary = (amount: number) => `₹${(amount / 100000).toFixed(1)}L`;

  const nextStatus = (status: JobStatus): JobStatus =>
    status === "Active" ? "Closed" : "Active";

  return (
    <div className="overflow-hidden rounded-xl border border-zinc-800 bg-[#111114]">
      <div className="flex items-center justify-between border-b border-zinc-800 px-5 py-4">
        <div>
          <h2 className="font-semibold text-white">All job openings</h2>
          <p className="mt-1 text-xs text-zinc-500">
            Manage your published and unpublished jobs.
          </p>
        </div>

        <span className="rounded-full border border-zinc-700 px-3 py-1 text-xs text-zinc-400">
          {jobs.length} jobs
        </span>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[850px] text-left">
          <thead>
            <tr className="border-b border-zinc-800 bg-zinc-900/40">
              {[
                "JOB TITLE",
                "DEPARTMENT",
                "LOCATION",
                "SALARY RANGE",
                "APPLICANTS",
                "STATUS",
                "ACTIONS",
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
            {jobs.map((job) => (
              <tr key={job.id} className="transition hover:bg-zinc-900/60">
                <td className="px-5 py-4">
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-violet-500/20 bg-violet-500/10 text-violet-400">
                      <BriefcaseBusiness size={18} />
                    </div>

                    <div>
                      <p className="text-sm font-medium text-zinc-200">
                        {job.title}
                      </p>
                      <p className="mt-1 text-xs text-zinc-500">
                        {job.id} · {job.employmentType}
                      </p>
                    </div>
                  </div>
                </td>

                <td className="px-5 py-4 text-sm text-zinc-400">
                  {job.department}
                </td>

                <td className="px-5 py-4">
                  <div className="flex items-center gap-1.5 text-sm text-zinc-400">
                    <MapPin size={14} />
                    {job.location}
                  </div>
                  <p className="mt-1 text-xs text-zinc-600">{job.workMode}</p>
                </td>

                <td className="px-5 py-4">
                  <p className="text-sm font-medium text-zinc-300">
                    {formatSalary(job.salaryMin)} –{" "}
                    {formatSalary(job.salaryMax)}
                  </p>
                  <p className="mt-1 text-xs text-zinc-600">Per annum</p>
                </td>

                <td className="px-5 py-4">
                  <div className="flex items-center gap-2 text-sm text-zinc-300">
                    <Users size={15} className="text-zinc-500" />
                    {job.applicants}
                  </div>
                </td>

                <td className="px-5 py-4">
                  <span
                    className={`rounded-full border px-2.5 py-1.5 text-[11px] font-medium ${statusStyles[job.status]}`}
                  >
                    {job.status}
                  </span>
                </td>

                <td className="relative px-5 py-4">
                  <button
                    onClick={() => setMenuId(menuId === job.id ? null : job.id)}
                    className="rounded-lg p-2 text-zinc-500 transition hover:bg-zinc-800 hover:text-white"
                  >
                    <MoreHorizontal size={18} />
                  </button>

                  {menuId === job.id && (
                    <>
                      <button
                        aria-label="Close action menu"
                        className="fixed inset-0 z-10 cursor-default"
                        onClick={() => setMenuId(null)}
                      />

                      <div className="absolute right-8 top-12 z-20 w-44 rounded-xl border border-zinc-700 bg-[#1a1a20] p-1.5 shadow-2xl">
                        <button
                          onClick={() => {
                            onEdit(job);
                            setMenuId(null);
                          }}
                          className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-xs text-zinc-300 hover:bg-zinc-800"
                        >
                          <Pencil size={14} />
                          Edit job
                        </button>

                        <button
                          onClick={() => {
                            onStatusChange(job.id, nextStatus(job.status));
                            setMenuId(null);
                          }}
                          className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-xs text-zinc-300 hover:bg-zinc-800"
                        >
                          <Power size={14} />
                          {job.status === "Active"
                            ? "Close job"
                            : "Activate job"}
                        </button>

                        <div className="my-1 border-t border-zinc-700" />

                        <button
                          onClick={() => {
                            onDelete(job.id);
                            setMenuId(null);
                          }}
                          className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-xs text-red-400 hover:bg-red-500/10"
                        >
                          <Trash2 size={14} />
                          Delete job
                        </button>
                      </div>
                    </>
                  )}
                </td>
              </tr>
            ))}

            {jobs.length === 0 && (
              <tr>
                <td colSpan={7} className="px-5 py-16 text-center">
                  <BriefcaseBusiness
                    size={25}
                    className="mx-auto text-zinc-600"
                  />
                  <p className="mt-3 text-sm font-medium text-zinc-300">
                    No jobs found
                  </p>
                  <p className="mt-1 text-xs text-zinc-500">
                    Try adjusting your filters or create a new job.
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

import { useState } from "react";
import {
  Pencil,
  ArrowUpRight,
  MapPin,
  BriefcaseBusiness,
  Eye,
  Trash2,
  MoreHorizontal,
} from "lucide-react";

import type { Candidate, CandidateStatus } from "../../types/candidate";
import EmptyState from "../common/EmptyState";

interface Props {
  candidates: Candidate[];
  onSelect: (candidate: Candidate) => void;
  onStatusChange: (id: string, status: CandidateStatus) => void;
  onDeleteCandidate: (id: string) => void;
  onEditCandidate: (candidate: Candidate) => void;
}

const statusStyles: Record<CandidateStatus, string> = {
  Applied: "bg-blue-500/10 text-blue-400 border-blue-500/20",
  Screening: "bg-amber-500/10 text-amber-400 border-amber-500/20",
  Shortlisted: "bg-violet-500/10 text-violet-400 border-violet-500/20",
  Interview: "bg-pink-500/10 text-pink-400 border-pink-500/20",
  Hired: "bg-emerald-500/10 text-emerald-400 border-emerald-500/20",
  Rejected: "bg-red-500/10 text-red-400 border-red-500/20",
};

export default function CandidateTable({
  candidates,
  onSelect,
  onStatusChange,
  onDeleteCandidate,
  onEditCandidate,
}: Props) {
  const [activeMenu, setActiveMenu] = useState<string | null>(null);

  if (candidates.length === 0) {
    return (
      <EmptyState
        title="No candidates found"
        description="Try adjusting your search or filters to see candidates."
      />
    );
  }

  return (
    <div className="overflow-hidden rounded-xl border border-zinc-800 bg-[#111114]">
      <div className="flex items-center justify-between border-b border-zinc-800 px-5 py-4">
        <div>
          <h2 className="font-semibold text-white">All candidates</h2>
          <p className="mt-1 text-xs text-zinc-500">
            Manage your recruitment pipeline
          </p>
        </div>

        <span className="rounded-full border border-zinc-700 px-3 py-1 text-xs text-zinc-400">
          {candidates.length} candidates
        </span>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[850px] text-left">
          <thead>
            <tr className="border-b border-zinc-800 bg-zinc-900/40">
              {[
                "CANDIDATE",
                "POSITION",
                "EXPERIENCE",
                "AI MATCH",
                "STATUS",
                "APPLIED",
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
            {candidates.map((candidate) => (
              <tr
                key={candidate.id}
                onClick={() => onSelect(candidate)}
                className="cursor-pointer transition hover:bg-zinc-900/70"
              >
                <td className="px-5 py-4">
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-violet-500/30 to-indigo-500/20 text-xs font-semibold text-violet-300">
                      {candidate.avatar}
                    </div>

                    <div>
                      <p className="text-sm font-medium text-zinc-200">
                        {candidate.name}
                      </p>
                      <p className="mt-1 text-xs text-zinc-500">
                        {candidate.email}
                      </p>
                    </div>
                  </div>
                </td>

                <td className="px-5 py-4">
                  <p className="text-sm text-zinc-300">{candidate.role}</p>
                  <p className="mt-1 flex items-center gap-1 text-xs text-zinc-500">
                    <MapPin size={12} />
                    {candidate.location}
                  </p>
                </td>

                <td className="px-5 py-4">
                  <span className="flex items-center gap-1 text-sm text-zinc-300">
                    <BriefcaseBusiness size={14} className="text-zinc-500" />
                    {candidate.experience} years
                  </span>
                </td>

                <td className="px-5 py-4">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-semibold text-emerald-400">
                      {candidate.matchScore}%
                    </span>
                    <ArrowUpRight size={13} className="text-emerald-400" />
                  </div>
                </td>

                <td className="px-5 py-4" onClick={(e) => e.stopPropagation()}>
                  <select
                    value={candidate.status}
                    onChange={(e) =>
                      onStatusChange(
                        candidate.id,
                        e.target.value as CandidateStatus,
                      )
                    }
                    className={`rounded-full border px-2.5 py-1.5 text-[11px] font-medium outline-none ${statusStyles[candidate.status]} bg-[#111114]`}
                  >
                    {Object.keys(statusStyles).map((status) => (
                      <option key={status} value={status}>
                        {status}
                      </option>
                    ))}
                  </select>
                </td>

                <td className="px-5 py-4 text-xs text-zinc-400">
                  {new Date(candidate.appliedDate).toLocaleDateString("en-IN", {
                    day: "2-digit",
                    month: "short",
                    year: "numeric",
                  })}
                </td>

                {/* Actions */}
                <td
                  className="relative px-5 py-4"
                  onClick={(e) => e.stopPropagation()}
                >
                  <div className="flex items-center justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => onEditCandidate(candidate)}
                      title="Edit candidate"
                      className="rounded-lg p-2 text-zinc-400 transition hover:bg-zinc-800 hover:text-white"
                    >
                      <Pencil size={15} />
                    </button>

                    <button
                      type="button"
                      onClick={() =>
                        setActiveMenu((current) =>
                          current === candidate.id ? null : candidate.id,
                        )
                      }
                      title="More actions"
                      aria-label={`More actions for ${candidate.name}`}
                      aria-expanded={activeMenu === candidate.id}
                      className="rounded-lg p-2 text-zinc-400 transition hover:bg-zinc-800 hover:text-white"
                    >
                      <MoreHorizontal size={18} />
                    </button>
                  </div>

                  {activeMenu === candidate.id && (
                    <>
                      <button
                        type="button"
                        aria-label="Close action menu"
                        className="fixed inset-0 z-40 cursor-default"
                        onClick={() => setActiveMenu(null)}
                      />

                      <div className="absolute right-5 bottom-full z-50 mb-2 w-48 rounded-xl border border-zinc-700 bg-[#18181b] p-1.5 shadow-2xl">
                        <button
                          type="button"
                          onClick={() => {
                            onSelect(candidate);
                            setActiveMenu(null);
                          }}
                          className="flex w-full items-center gap-2 rounded-lg px-3 py-2.5 text-left text-xs text-zinc-300 transition hover:bg-zinc-800 hover:text-white"
                        >
                          <Eye size={14} />
                          View details
                        </button>

                        <div className="my-1 border-t border-zinc-800" />

                        <button
                          type="button"
                          onClick={() => {
                            onDeleteCandidate(candidate.id);
                            setActiveMenu(null);
                          }}
                          className="flex w-full items-center gap-2 rounded-lg px-3 py-2.5 text-left text-xs text-red-400 transition hover:bg-red-500/10"
                        >
                          <Trash2 size={14} />
                          Delete candidate
                        </button>
                      </div>
                    </>
                  )}
                </td>
              </tr>
            ))}

            {candidates.length === 0 && (
              <tr>
                <td colSpan={7} className="px-5 py-16 text-center">
                  <p className="text-sm font-medium text-zinc-300">
                    No candidates found
                  </p>
                  <p className="mt-2 text-xs text-zinc-500">
                    Try changing your search or filters.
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

import {
  X,
  Mail,
  Phone,
  MapPin,
  BriefcaseBusiness,
  CalendarDays,
  Sparkles,
  ExternalLink,
  Pencil,
} from "lucide-react";

import type { Candidate, CandidateStatus } from "../../types/candidate";

interface Props {
  candidate: Candidate | null;
  onClose: () => void;
  onStatusChange: (id: string, status: CandidateStatus) => void;
  onEdit: (candidate: Candidate) => void;
}

export default function CandidateDetails({
  candidate,
  onClose,
  onStatusChange,
  onEdit,
}: Props) {
  if (!candidate) return null;

  return (
    <div className="fixed inset-0 z-[60] flex justify-end bg-black/60 backdrop-blur-sm">
      <div className="flex h-full w-full max-w-[500px] flex-col border-l border-zinc-800 bg-[#111114] shadow-2xl">
        <div className="flex items-center justify-between border-b border-zinc-800 p-5">
          <div>
            <p className="text-sm font-semibold text-white">
              Candidate profile
            </p>
            <p className="mt-1 text-xs text-zinc-500">{candidate.id}</p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => onEdit(candidate)}
              className="flex items-center gap-2 rounded-lg border border-zinc-700 px-3 py-2 text-xs text-zinc-300 transition hover:bg-zinc-800 hover:text-white"
            >
              <Pencil size={14} />
              Edit
            </button>

            <button
              type="button"
              onClick={onClose}
              aria-label="Close candidate profile"
              className="rounded-lg p-2 text-zinc-400 hover:bg-zinc-800 hover:text-white"
            >
              <X size={20} />
            </button>
          </div>
        </div>

        <div className="flex-1 space-y-7 overflow-y-auto p-6">
          <div className="text-center">
            <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-2xl bg-gradient-to-br from-violet-500/30 to-indigo-500/20 text-2xl font-bold text-violet-300">
              {candidate.avatar}
            </div>

            <h2 className="mt-4 text-xl font-bold text-white">
              {candidate.name}
            </h2>

            <p className="mt-1 text-sm text-zinc-400">{candidate.role}</p>

            <div className="mt-4 flex justify-center">
              <span className="rounded-full border border-emerald-500/20 bg-emerald-500/10 px-3 py-1.5 text-xs font-semibold text-emerald-400">
                {candidate.matchScore}% AI match
              </span>
            </div>
          </div>

          <div className="rounded-xl border border-zinc-800 bg-zinc-900/50 p-4">
            <div className="mb-4 flex items-center gap-2">
              <Sparkles size={16} className="text-violet-400" />
              <h3 className="text-sm font-semibold text-white">
                Application status
              </h3>
            </div>

            <select
              value={candidate.status}
              onChange={(e) =>
                onStatusChange(candidate.id, e.target.value as CandidateStatus)
              }
              className="w-full rounded-lg border border-zinc-700 bg-[#09090b] p-3 text-sm text-zinc-200 outline-none focus:border-violet-500"
            >
              {[
                "Applied",
                "Screening",
                "Shortlisted",
                "Interview",
                "Hired",
                "Rejected",
              ].map((status) => (
                <option key={status} value={status}>
                  {status}
                </option>
              ))}
            </select>
          </div>

          <section>
            <h3 className="mb-4 text-sm font-semibold text-white">
              Contact information
            </h3>

            <div className="space-y-4">
              {[
                { icon: Mail, value: candidate.email },
                { icon: Phone, value: candidate.phone },
                { icon: MapPin, value: candidate.location },
              ].map((item) => {
                const Icon = item.icon;

                return (
                  <div key={item.value} className="flex items-center gap-3">
                    <Icon size={17} className="text-zinc-500" />
                    <span className="text-sm text-zinc-300">{item.value}</span>
                  </div>
                );
              })}
            </div>
          </section>

          <section>
            <h3 className="mb-4 text-sm font-semibold text-white">
              Professional information
            </h3>

            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-lg border border-zinc-800 p-3">
                <BriefcaseBusiness size={17} className="mb-3 text-violet-400" />
                <p className="text-xs text-zinc-500">Experience</p>
                <p className="mt-1 text-sm font-semibold text-zinc-200">
                  {candidate.experience} years
                </p>
              </div>

              <div className="rounded-lg border border-zinc-800 p-3">
                <CalendarDays size={17} className="mb-3 text-violet-400" />
                <p className="text-xs text-zinc-500">Applied on</p>
                <p className="mt-1 text-sm font-semibold text-zinc-200">
                  {new Date(candidate.appliedDate).toLocaleDateString("en-IN", {
                    day: "2-digit",
                    month: "short",
                    year: "numeric",
                  })}
                </p>
              </div>
            </div>

            <p className="mt-4 text-xs text-zinc-500">Previous company</p>
            <p className="mt-1 text-sm text-zinc-200">{candidate.company}</p>
          </section>

          <section>
            <h3 className="mb-4 text-sm font-semibold text-white">
              Skills & expertise
            </h3>

            <div className="flex flex-wrap gap-2">
              {candidate.skills.map((skill) => (
                <span
                  key={skill}
                  className="rounded-lg border border-zinc-700 bg-zinc-900 px-3 py-2 text-xs text-zinc-300"
                >
                  {skill}
                </span>
              ))}
            </div>
          </section>

          <button className="flex w-full items-center justify-center gap-2 rounded-lg border border-zinc-700 py-3 text-sm text-zinc-300 transition hover:bg-zinc-800">
            View resume
            <ExternalLink size={15} />
          </button>
        </div>
      </div>
    </div>
  );
}

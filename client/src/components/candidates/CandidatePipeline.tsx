import { useState } from "react";
import {
  BriefcaseBusiness,
  MapPin,
  GripVertical,
  Sparkles,
  Users,
} from "lucide-react";

import type { Candidate, CandidateStatus } from "../../types/candidate";
import EmptyState from "../common/EmptyState";

interface Props {
  candidates: Candidate[];
  onSelect: (candidate: Candidate) => void;
  onStatusChange: (id: string, status: CandidateStatus) => void;
}

const stages: {
  name: CandidateStatus;
  color: string;
  dot: string;
}[] = [
  { name: "Applied", color: "border-blue-500/30", dot: "bg-blue-400" },
  { name: "Screening", color: "border-amber-500/30", dot: "bg-amber-400" },
  { name: "Shortlisted", color: "border-violet-500/30", dot: "bg-violet-400" },
  { name: "Interview", color: "border-pink-500/30", dot: "bg-pink-400" },
  { name: "Hired", color: "border-emerald-500/30", dot: "bg-emerald-400" },
  { name: "Rejected", color: "border-red-500/30", dot: "bg-red-400" },
];

const avatarColors = [
  "bg-blue-500/20 text-blue-400",
  "bg-violet-500/20 text-violet-400",
  "bg-pink-500/20 text-pink-400",
  "bg-amber-500/20 text-amber-400",
  "bg-emerald-500/20 text-emerald-400",
];

export default function CandidatePipeline({
  candidates,
  onSelect,
  onStatusChange,
}: Props) {
  const [draggedId, setDraggedId] = useState<string | null>(null);
  const [activeStage, setActiveStage] = useState<CandidateStatus | null>(null);

  if (candidates.length === 0) {
    return (
      <EmptyState
        title="Your pipeline is empty"
        description="Add a candidate to start organizing applicants by hiring stage."
      />
    );
  }

  const handleDragStart = (e: React.DragEvent<HTMLDivElement>, id: string) => {
    setDraggedId(id);
    e.dataTransfer.effectAllowed = "move";
    e.dataTransfer.setData("text/plain", id);
  };

  const handleDragEnd = () => {
    setDraggedId(null);
    setActiveStage(null);
  };

  const handleDrop = (
    e: React.DragEvent<HTMLDivElement>,
    stage: CandidateStatus,
  ) => {
    e.preventDefault();

    const id = e.dataTransfer.getData("text/plain") || draggedId;

    if (id) {
      onStatusChange(id, stage);
    }

    setDraggedId(null);
    setActiveStage(null);
  };

  return (
    <div className="overflow-x-auto pb-5">
      <div className="flex min-w-max items-start gap-4">
        {stages.map((stage) => {
          const stageCandidates = candidates.filter(
            (candidate) => candidate.status === stage.name,
          );

          const isActive = activeStage === stage.name;

          return (
            <div
              key={stage.name}
              onDragOver={(e) => {
                e.preventDefault();
                setActiveStage(stage.name);
              }}
              onDragLeave={(e) => {
                if (!e.currentTarget.contains(e.relatedTarget as Node)) {
                  setActiveStage(null);
                }
              }}
              onDrop={(e) => handleDrop(e, stage.name)}
              className={`flex w-[280px] flex-col rounded-xl border bg-[#111114] transition-all ${
                isActive ? `${stage.color} bg-zinc-900` : "border-zinc-800"
              }`}
            >
              {/* Column Header */}
              <div className="flex items-center justify-between border-b border-zinc-800 px-4 py-4">
                <div className="flex items-center gap-2">
                  <span className={`h-2 w-2 rounded-full ${stage.dot}`} />

                  <h3 className="text-sm font-semibold text-zinc-200">
                    {stage.name}
                  </h3>

                  <span className="rounded-md bg-zinc-800 px-2 py-0.5 text-[11px] text-zinc-400">
                    {stageCandidates.length}
                  </span>
                </div>

                <GripVertical size={16} className="text-zinc-600" />
              </div>

              {/* Candidate Cards */}
              <div className="flex min-h-[420px] flex-col gap-3 p-3">
                {stageCandidates.map((candidate, index) => (
                  <div
                    key={candidate.id}
                    draggable
                    onDragStart={(e) => handleDragStart(e, candidate.id)}
                    onDragEnd={handleDragEnd}
                    onClick={() => onSelect(candidate)}
                    className={`group cursor-grab rounded-xl border border-zinc-800 bg-[#19191f] p-4 transition-all hover:border-violet-500/40 hover:bg-[#1d1d25] active:cursor-grabbing ${
                      draggedId === candidate.id ? "scale-95 opacity-40" : ""
                    }`}
                  >
                    {/* Candidate identity */}
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex min-w-0 items-center gap-3">
                        <div
                          className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-xs font-semibold ${
                            avatarColors[index % avatarColors.length]
                          }`}
                        >
                          {candidate.avatar}
                        </div>

                        <div className="min-w-0">
                          <p className="truncate text-sm font-semibold text-zinc-200">
                            {candidate.name}
                          </p>

                          <p className="mt-1 truncate text-[11px] text-zinc-500">
                            {candidate.id}
                          </p>
                        </div>
                      </div>

                      <GripVertical
                        size={16}
                        className="shrink-0 text-zinc-600 opacity-0 transition group-hover:opacity-100"
                      />
                    </div>

                    {/* Role */}
                    <p className="mt-4 text-xs font-medium text-zinc-300">
                      {candidate.role}
                    </p>

                    <div className="mt-2 space-y-2">
                      <p className="flex items-center gap-2 text-[11px] text-zinc-500">
                        <BriefcaseBusiness size={13} />
                        {candidate.experience} years experience
                      </p>

                      <p className="flex items-center gap-2 text-[11px] text-zinc-500">
                        <MapPin size={13} />
                        {candidate.location}
                      </p>
                    </div>

                    {/* Skills */}
                    <div className="mt-4 flex flex-wrap gap-1.5">
                      {candidate.skills.slice(0, 3).map((skill) => (
                        <span
                          key={skill}
                          className="rounded-md border border-zinc-700/70 bg-zinc-800/70 px-2 py-1 text-[10px] text-zinc-400"
                        >
                          {skill}
                        </span>
                      ))}

                      {candidate.skills.length > 3 && (
                        <span className="rounded-md bg-zinc-800 px-2 py-1 text-[10px] text-zinc-500">
                          +{candidate.skills.length - 3}
                        </span>
                      )}
                    </div>

                    {/* Footer */}
                    <div className="mt-4 flex items-center justify-between border-t border-zinc-800 pt-3">
                      <div className="flex items-center gap-1.5">
                        <Sparkles size={13} className="text-violet-400" />
                        <span className="text-xs font-semibold text-violet-400">
                          {candidate.matchScore}% match
                        </span>
                      </div>

                      <span className="text-[10px] text-zinc-600">
                        {new Date(candidate.appliedDate).toLocaleDateString(
                          "en-IN",
                          { day: "2-digit", month: "short" },
                        )}
                      </span>
                    </div>
                  </div>
                ))}

                {/* Empty stage */}
                {stageCandidates.length === 0 && (
                  <div className="flex flex-1 flex-col items-center justify-center rounded-lg border border-dashed border-zinc-800 py-12 text-center">
                    <Users size={20} className="text-zinc-600" />

                    <p className="mt-3 text-xs font-medium text-zinc-500">
                      No candidates yet
                    </p>

                    <p className="mt-1 text-[10px] text-zinc-600">
                      Drop candidates here
                    </p>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

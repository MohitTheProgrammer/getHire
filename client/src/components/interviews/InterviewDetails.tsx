import { useEffect, useState } from "react";
import {
  X,
  Mail,
  CalendarDays,
  Clock,
  Video,
  MapPin,
  Phone,
  Star,
  MessageSquare,
  ExternalLink,
} from "lucide-react";

import type { Interview, InterviewStatus } from "../../types/interview";

interface Props {
  interview: Interview | null;
  onClose: () => void;
  onUpdate: (interview: Interview) => void;
}

export default function InterviewDetails({
  interview,
  onClose,
  onUpdate,
}: Props) {
  const [rating, setRating] = useState(0);
  const [feedback, setFeedback] = useState("");

  useEffect(() => {
    setRating(interview?.rating ?? 0);
    setFeedback(interview?.feedback ?? "");
  }, [interview]);

  if (!interview) return null;

  const updateStatus = (status: InterviewStatus) => {
    onUpdate({ ...interview, status });
  };

  const saveFeedback = () => {
    onUpdate({
      ...interview,
      rating,
      feedback: feedback.trim(),
      status: "Completed",
    });
  };

  const inputClass =
    "w-full rounded-lg border border-zinc-800 bg-[#09090b] px-3 py-3 text-sm text-white outline-none focus:border-violet-500";

  return (
    <div
      className="fixed inset-0 z-[60] flex justify-end bg-black/60 backdrop-blur-sm"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="flex h-full w-full max-w-[520px] flex-col border-l border-zinc-800 bg-[#111114] shadow-2xl">
        <div className="flex items-center justify-between border-b border-zinc-800 p-5">
          <div>
            <h2 className="text-sm font-semibold text-white">
              Interview details
            </h2>
            <p className="mt-1 text-xs text-zinc-500">{interview.id}</p>
          </div>

          <button
            onClick={onClose}
            className="rounded-lg p-2 text-zinc-400 hover:bg-zinc-800"
          >
            <X size={20} />
          </button>
        </div>

        <div className="flex-1 space-y-7 overflow-y-auto p-6">
          {/* Candidate */}
          <section>
            <div className="flex items-center gap-4">
              <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-gradient-to-br from-violet-500/30 to-indigo-500/20 text-lg font-bold text-violet-300">
                {interview.candidateName
                  .split(" ")
                  .map((word) => word[0])
                  .join("")
                  .slice(0, 2)}
              </div>

              <div className="min-w-0">
                <h3 className="text-lg font-bold text-white">
                  {interview.candidateName}
                </h3>
                <p className="mt-1 text-sm text-zinc-400">
                  {interview.jobTitle}
                </p>
                <p className="mt-1 text-xs text-zinc-500">
                  {interview.candidateId}
                </p>
              </div>
            </div>
          </section>

          {/* Status */}
          <section className="rounded-xl border border-zinc-800 bg-zinc-900/40 p-4">
            <label className="mb-3 block text-xs font-medium text-zinc-400">
              Interview status
            </label>

            <select
              value={interview.status}
              onChange={(e) => updateStatus(e.target.value as InterviewStatus)}
              className={inputClass}
            >
              <option value="Scheduled">Scheduled</option>
              <option value="Completed">Completed</option>
              <option value="Cancelled">Cancelled</option>
            </select>
          </section>

          {/* Schedule */}
          <section>
            <h3 className="mb-4 text-sm font-semibold text-white">
              Schedule information
            </h3>

            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-xl border border-zinc-800 p-3">
                <CalendarDays size={17} className="mb-3 text-violet-400" />
                <p className="text-xs text-zinc-500">Date</p>
                <p className="mt-1 text-sm text-zinc-200">
                  {new Date(`${interview.date}T00:00:00`).toLocaleDateString(
                    "en-IN",
                    {
                      day: "2-digit",
                      month: "short",
                      year: "numeric",
                    },
                  )}
                </p>
              </div>

              <div className="rounded-xl border border-zinc-800 p-3">
                <Clock size={17} className="mb-3 text-violet-400" />
                <p className="text-xs text-zinc-500">Time & duration</p>
                <p className="mt-1 text-sm text-zinc-200">
                  {interview.time} · {interview.duration} min
                </p>
              </div>
            </div>

            <div className="mt-3 rounded-xl border border-zinc-800 p-4">
              <div className="flex items-center gap-3">
                {interview.mode === "Video" ? (
                  <Video className="text-violet-400" size={18} />
                ) : interview.mode === "Phone" ? (
                  <Phone className="text-violet-400" size={18} />
                ) : (
                  <MapPin className="text-violet-400" size={18} />
                )}

                <div>
                  <p className="text-sm text-zinc-200">
                    {interview.mode} interview
                  </p>
                  <p className="mt-1 text-xs text-zinc-500">
                    {interview.mode === "In-person"
                      ? interview.location || "Location not specified"
                      : interview.mode === "Video"
                        ? "Online meeting"
                        : "Phone interview"}
                  </p>
                </div>
              </div>

              {interview.meetingLink && (
                <a
                  href={interview.meetingLink}
                  target="_blank"
                  rel="noreferrer"
                  className="mt-4 flex items-center gap-2 text-xs font-medium text-violet-400 hover:text-violet-300"
                >
                  Join meeting
                  <ExternalLink size={13} />
                </a>
              )}
            </div>
          </section>

          {/* Interviewer */}
          <section>
            <h3 className="mb-4 text-sm font-semibold text-white">
              Interviewer
            </h3>

            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-zinc-800 text-sm font-semibold text-zinc-300">
                {interview.interviewer
                  .split(" ")
                  .map((word) => word[0])
                  .join("")
                  .slice(0, 2)}
              </div>

              <div>
                <p className="text-sm font-medium text-zinc-200">
                  {interview.interviewer}
                </p>
                <p className="mt-1 flex items-center gap-1 text-xs text-zinc-500">
                  <Mail size={12} />
                  {interview.interviewerEmail}
                </p>
              </div>
            </div>

            <div className="mt-4">
              <p className="mb-2 text-xs text-zinc-500">Interview round</p>
              <span className="rounded-full border border-violet-500/20 bg-violet-500/10 px-3 py-1.5 text-xs text-violet-400">
                {interview.round}
              </span>
            </div>
          </section>

          {/* Feedback */}
          <section className="border-t border-zinc-800 pt-6">
            <div className="mb-4 flex items-center gap-2">
              <MessageSquare size={17} className="text-violet-400" />
              <h3 className="text-sm font-semibold text-white">
                Interview feedback
              </h3>
            </div>

            <p className="mb-3 text-xs text-zinc-500">
              Rate the candidate's performance
            </p>

            <div className="mb-5 flex gap-2">
              {[1, 2, 3, 4, 5].map((value) => (
                <button
                  key={value}
                  onClick={() => setRating(value)}
                  className="transition hover:scale-110"
                  aria-label={`Rate ${value} out of 5`}
                >
                  <Star
                    size={27}
                    className={
                      value <= rating
                        ? "fill-amber-400 text-amber-400"
                        : "text-zinc-700"
                    }
                  />
                </button>
              ))}

              <span className="ml-2 self-center text-xs text-zinc-500">
                {rating ? `${rating}/5` : "Not rated"}
              </span>
            </div>

            <textarea
              rows={5}
              value={feedback}
              onChange={(e) => setFeedback(e.target.value)}
              placeholder="Write interview feedback, strengths, weaknesses and recommendations..."
              className={`${inputClass} resize-none`}
            />

            <button
              onClick={saveFeedback}
              disabled={rating === 0 || !feedback.trim()}
              className="mt-3 w-full rounded-lg bg-violet-600 py-3 text-sm font-semibold text-white transition hover:bg-violet-500 disabled:cursor-not-allowed disabled:opacity-40"
            >
              Save feedback & complete interview
            </button>
          </section>
        </div>
      </div>
    </div>
  );
}

import { useEffect, useState } from "react";
import { CalendarPlus, X } from "lucide-react";

import type {
  Interview,
  InterviewMode,
  InterviewRound,
  InterviewStatus,
} from "../../types/interview";
import type { ChangeEvent, FormEvent } from "react";

import type { Candidate } from "../../types/candidate";
import type { Job } from "../../types/job";

interface Props {
  open: boolean;
  onClose: () => void;
  onSave: (interview: Interview) => void;
  candidates: Candidate[];
  jobs: Job[];
}

const initialForm = {
  candidateId: "",
  jobId: "",
  round: "Technical Round" as InterviewRound,
  interviewer: "",
  interviewerEmail: "",
  date: "",
  time: "10:00",
  duration: "60",
  mode: "Video" as InterviewMode,
  meetingLink: "",
  location: "",
};

export default function InterviewModal({
  open,
  onClose,
  onSave,
  candidates,
  jobs,
}: Props) {
  const [form, setForm] = useState(initialForm);

  useEffect(() => {
    if (open) setForm(initialForm);
  }, [open]);

  if (!open) return null;

  const selectedCandidate = candidates.find(
    (candidate) => candidate.id === form.candidateId,
  );

  const handleChange = (
    e: ChangeEvent<HTMLInputElement | HTMLSelectElement>,
  ) => {
    setForm((previous) => ({
      ...previous,
      [e.target.name]: e.target.value,
    }));
  };

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!selectedCandidate || !form.jobId) return;

    const selectedJob = jobs.find((job) => job.id === form.jobId);

    if (!selectedJob) return;

    const interview: Interview = {
      id: `INT-${Date.now()}`,
      candidateId: selectedCandidate.id,
      candidateName: selectedCandidate.name,
      candidateEmail: selectedCandidate.email,
      jobTitle: selectedJob.title,
      round: form.round,
      interviewer: form.interviewer.trim(),
      interviewerEmail: form.interviewerEmail.trim(),
      date: form.date,
      time: form.time,
      duration: Number(form.duration),
      mode: form.mode,
      meetingLink: form.meetingLink.trim(),
      location: form.location.trim(),
      status: "Scheduled" as InterviewStatus,
      rating: null,
      feedback: "",
    };

    onSave(interview);
  };

  const inputClass =
    "w-full rounded-lg border border-zinc-800 bg-[#09090b] px-3 py-3 text-sm text-white outline-none placeholder:text-zinc-600 focus:border-violet-500";

  const labelClass = "mb-2 block text-xs font-medium text-zinc-400";

  const availableJobs = jobs.filter((job) => job.status === "Active");

  return (
    <div
      className="fixed inset-0 z-[70] flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="flex max-h-[92vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-zinc-800 bg-[#111114] shadow-2xl">
        <div className="flex items-center justify-between border-b border-zinc-800 p-5">
          <div className="flex items-center gap-3">
            <div className="rounded-lg bg-violet-500/10 p-2.5 text-violet-400">
              <CalendarPlus size={20} />
            </div>

            <div>
              <h2 className="font-semibold text-white">Schedule interview</h2>
              <p className="mt-1 text-xs text-zinc-500">
                Create a new candidate interview.
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="rounded-lg p-2 text-zinc-400 hover:bg-zinc-800"
          >
            <X size={19} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex min-h-0 flex-1 flex-col">
          <div className="flex-1 space-y-4 overflow-y-auto p-5">
            <div>
              <label className={labelClass}>Candidate *</label>
              <select
                name="candidateId"
                required
                value={form.candidateId}
                onChange={handleChange}
                className={inputClass}
              >
                <option value="">Select candidate</option>
                {candidates.map((candidate) => (
                  <option key={candidate.id} value={candidate.id}>
                    {candidate.name} — {candidate.role}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className={labelClass}>Job opening *</label>
              <select
                name="jobId"
                required
                value={form.jobId}
                onChange={handleChange}
                className={inputClass}
              >
                <option value="">Select job</option>
                {availableJobs.map((job) => (
                  <option key={job.id} value={job.id}>
                    {job.title}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className={labelClass}>Interview round</label>
                <select
                  name="round"
                  value={form.round}
                  onChange={handleChange}
                  className={inputClass}
                >
                  <option>HR Round</option>
                  <option>Technical Round</option>
                  <option>System Design</option>
                  <option>Managerial Round</option>
                  <option>Final Round</option>
                </select>
              </div>

              <div>
                <label className={labelClass}>Interview mode</label>
                <select
                  name="mode"
                  value={form.mode}
                  onChange={handleChange}
                  className={inputClass}
                >
                  <option>Video</option>
                  <option>In-person</option>
                  <option>Phone</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div>
                <label className={labelClass}>Date *</label>
                <input
                  type="date"
                  name="date"
                  required
                  min={new Date().toISOString().slice(0, 10)}
                  value={form.date}
                  onChange={handleChange}
                  className={inputClass}
                />
              </div>

              <div>
                <label className={labelClass}>Time *</label>
                <input
                  type="time"
                  name="time"
                  required
                  value={form.time}
                  onChange={handleChange}
                  className={inputClass}
                />
              </div>

              <div>
                <label className={labelClass}>Duration</label>
                <select
                  name="duration"
                  value={form.duration}
                  onChange={handleChange}
                  className={inputClass}
                >
                  <option value="30">30 minutes</option>
                  <option value="45">45 minutes</option>
                  <option value="60">60 minutes</option>
                  <option value="90">90 minutes</option>
                </select>
              </div>
            </div>

            <div>
              <label className={labelClass}>Interviewer name *</label>
              <input
                name="interviewer"
                required
                value={form.interviewer}
                onChange={handleChange}
                placeholder="David Wilson"
                className={inputClass}
              />
            </div>

            <div>
              <label className={labelClass}>Interviewer email *</label>
              <input
                type="email"
                name="interviewerEmail"
                required
                value={form.interviewerEmail}
                onChange={handleChange}
                placeholder="interviewer@company.com"
                className={inputClass}
              />
            </div>

            {form.mode === "Video" && (
              <div>
                <label className={labelClass}>Meeting link</label>
                <input
                  name="meetingLink"
                  type="url"
                  value={form.meetingLink}
                  onChange={handleChange}
                  placeholder="https://meet.google.com/..."
                  className={inputClass}
                />
              </div>
            )}

            {form.mode === "In-person" && (
              <div>
                <label className={labelClass}>Interview location</label>
                <input
                  name="location"
                  value={form.location}
                  onChange={handleChange}
                  placeholder="Office address"
                  className={inputClass}
                />
              </div>
            )}
          </div>

          <div className="flex justify-end gap-3 border-t border-zinc-800 p-5">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-zinc-700 px-4 py-2.5 text-sm text-zinc-300 hover:bg-zinc-800"
            >
              Cancel
            </button>

            <button
              type="submit"
              className="rounded-lg bg-violet-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-violet-500"
            >
              Schedule interview
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

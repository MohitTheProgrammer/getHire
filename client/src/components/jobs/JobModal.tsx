import { useEffect, useState } from "react";
import { BriefcaseBusiness, X, Plus, Trash2 } from "lucide-react";

import type { Job, EmploymentType, WorkMode, JobStatus } from "../../types/job";

interface Props {
  open: boolean;
  job: Job | null;
  onClose: () => void;
  onSave: (job: Job) => void;
}

const emptyForm = {
  title: "",
  department: "Engineering",
  location: "",
  employmentType: "Full-time" as EmploymentType,
  workMode: "Hybrid" as WorkMode,
  experience: "",
  salaryMin: "",
  salaryMax: "",
  description: "",
  requirements: [""],
  status: "Draft" as JobStatus,
};

export default function JobModal({ open, job, onClose, onSave }: Props) {
  const [form, setForm] = useState(emptyForm);

  useEffect(() => {
    if (!open) return;

    if (job) {
      setForm({
        title: job.title,
        department: job.department,
        location: job.location,
        employmentType: job.employmentType,
        workMode: job.workMode,
        experience: job.experience,
        salaryMin: String(job.salaryMin),
        salaryMax: String(job.salaryMax),
        description: job.description,
        requirements: job.requirements.length ? [...job.requirements] : [""],
        status: job.status,
      });
    } else {
      setForm(emptyForm);
    }
  }, [open, job]);

  if (!open) return null;

  const updateField = (field: keyof typeof emptyForm, value: string) => {
    setForm(
      (previous) =>
        ({
          ...previous,
          [field]: value,
        }) as typeof emptyForm,
    );
  };

  const updateRequirement = (index: number, value: string) => {
    setForm((previous) => ({
      ...previous,
      requirements: previous.requirements.map((item, i) =>
        i === index ? value : item,
      ),
    }));
  };

  const addRequirement = () => {
    setForm((previous) => ({
      ...previous,
      requirements: [...previous.requirements, ""],
    }));
  };

  const removeRequirement = (index: number) => {
    setForm((previous) => ({
      ...previous,
      requirements: previous.requirements.filter((_, i) => i !== index),
    }));
  };

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    const salaryMin = Number(form.salaryMin);
    const salaryMax = Number(form.salaryMax);

    if (
      !form.title.trim() ||
      !form.location.trim() ||
      !form.experience.trim() ||
      !form.description.trim()
    ) {
      return;
    }

    if (
      !Number.isFinite(salaryMin) ||
      !Number.isFinite(salaryMax) ||
      salaryMin < 0 ||
      salaryMax < salaryMin
    ) {
      return;
    }

    const savedJob: Job = {
      id: job?.id || `JOB-${Date.now()}`,
      title: form.title.trim(),
      department: form.department,
      location: form.location.trim(),
      employmentType: form.employmentType,
      workMode: form.workMode,
      experience: form.experience.trim(),
      salaryMin,
      salaryMax,
      description: form.description.trim(),
      requirements: form.requirements
        .map((item) => item.trim())
        .filter(Boolean),
      status: form.status,
      applicants: job?.applicants ?? 0,
      createdAt: job?.createdAt ?? new Date().toISOString().slice(0, 10),
    };

    onSave(savedJob);
  };

  const inputClass =
    "w-full rounded-lg border border-zinc-800 bg-[#09090b] px-3 py-3 text-sm text-white outline-none placeholder:text-zinc-600 focus:border-violet-500";

  const labelClass = "mb-2 block text-xs font-medium text-zinc-400";

  return (
    <div
      className="fixed inset-0 z-[70] flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="flex max-h-[92vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-zinc-800 bg-[#111114] shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-zinc-800 p-5">
          <div className="flex items-center gap-3">
            <div className="rounded-lg bg-violet-500/10 p-2.5 text-violet-400">
              <BriefcaseBusiness size={20} />
            </div>

            <div>
              <h2 className="font-semibold text-white">
                {job ? "Edit job opening" : "Create job opening"}
              </h2>
              <p className="mt-1 text-xs text-zinc-500">
                Fill in the details of this opportunity.
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="rounded-lg p-2 text-zinc-400 hover:bg-zinc-800 hover:text-white"
          >
            <X size={19} />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="flex min-h-0 flex-1 flex-col">
          <div className="flex-1 space-y-5 overflow-y-auto p-5">
            {/* Job title */}
            <div>
              <label className={labelClass}>Job title *</label>

              <input
                required
                value={form.title}
                onChange={(e) => updateField("title", e.target.value)}
                placeholder="e.g. Senior React Developer"
                className={inputClass}
              />
            </div>

            {/* Department and employment */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className={labelClass}>Department</label>

                <select
                  value={form.department}
                  onChange={(e) => updateField("department", e.target.value)}
                  className={inputClass}
                >
                  <option>Engineering</option>
                  <option>Design</option>
                  <option>Marketing</option>
                  <option>Human Resources</option>
                  <option>Sales</option>
                  <option>Finance</option>
                </select>
              </div>

              <div>
                <label className={labelClass}>Employment type</label>

                <select
                  value={form.employmentType}
                  onChange={(e) =>
                    updateField("employmentType", e.target.value)
                  }
                  className={inputClass}
                >
                  <option>Full-time</option>
                  <option>Part-time</option>
                  <option>Contract</option>
                  <option>Internship</option>
                </select>
              </div>
            </div>

            {/* Location and work mode */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className={labelClass}>Location *</label>

                <input
                  required
                  value={form.location}
                  onChange={(e) => updateField("location", e.target.value)}
                  placeholder="Delhi, India"
                  className={inputClass}
                />
              </div>

              <div>
                <label className={labelClass}>Work mode</label>

                <select
                  value={form.workMode}
                  onChange={(e) => updateField("workMode", e.target.value)}
                  className={inputClass}
                >
                  <option>Remote</option>
                  <option>Hybrid</option>
                  <option>On-site</option>
                </select>
              </div>
            </div>

            {/* Experience and salary */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div>
                <label className={labelClass}>Experience *</label>

                <input
                  required
                  value={form.experience}
                  onChange={(e) => updateField("experience", e.target.value)}
                  placeholder="2-4 years"
                  className={inputClass}
                />
              </div>

              <div>
                <label className={labelClass}>Min salary (₹/year)</label>

                <input
                  type="number"
                  min="0"
                  required
                  value={form.salaryMin}
                  onChange={(e) => updateField("salaryMin", e.target.value)}
                  placeholder="600000"
                  className={inputClass}
                />
              </div>

              <div>
                <label className={labelClass}>Max salary (₹/year)</label>

                <input
                  type="number"
                  min="0"
                  required
                  value={form.salaryMax}
                  onChange={(e) => updateField("salaryMax", e.target.value)}
                  placeholder="1000000"
                  className={inputClass}
                />
              </div>
            </div>

            {/* Description */}
            <div>
              <label className={labelClass}>Job description *</label>

              <textarea
                required
                rows={4}
                value={form.description}
                onChange={(e) => updateField("description", e.target.value)}
                placeholder="Describe the role, responsibilities and expectations..."
                className={`${inputClass} resize-none`}
              />
            </div>

            {/* Requirements */}
            <div>
              <div className="mb-3 flex items-center justify-between">
                <label className="text-xs font-medium text-zinc-400">
                  Requirements
                </label>

                <button
                  type="button"
                  onClick={addRequirement}
                  className="flex items-center gap-1 text-xs text-violet-400 hover:text-violet-300"
                >
                  <Plus size={14} />
                  Add requirement
                </button>
              </div>

              <div className="space-y-2">
                {form.requirements.map((requirement, index) => (
                  <div key={index} className="flex gap-2">
                    <input
                      value={requirement}
                      onChange={(e) => updateRequirement(index, e.target.value)}
                      placeholder={`Requirement ${index + 1}`}
                      className={inputClass}
                    />

                    <button
                      type="button"
                      disabled={form.requirements.length === 1}
                      onClick={() => removeRequirement(index)}
                      className="rounded-lg border border-zinc-800 px-3 text-zinc-500 hover:bg-red-500/10 hover:text-red-400 disabled:opacity-30"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {/* Job status */}
            <div>
              <label className={labelClass}>Publication status</label>

              <select
                value={form.status}
                onChange={(e) => updateField("status", e.target.value)}
                className={inputClass}
              >
                <option value="Draft">Save as draft</option>
                <option value="Active">Publish job</option>
                <option value="Closed">Closed</option>
              </select>
            </div>
          </div>

          {/* Footer */}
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
              className="rounded-lg bg-violet-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-violet-500"
            >
              {job ? "Save changes" : "Create job"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

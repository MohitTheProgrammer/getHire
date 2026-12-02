import { useEffect, useState } from "react";
import { X, UserPlus, Pencil } from "lucide-react";

import type { Candidate } from "../../types/candidate";

interface Props {
  open: boolean;
  candidate?: Candidate | null;
  onClose: () => void;
  onSave: (candidate: Candidate) => void;
}

interface CandidateForm {
  name: string;
  email: string;
  phone: string;
  role: string;
  company: string;
  experience: string;
  location: string;
}

const initialForm: CandidateForm = {
  name: "",
  email: "",
  phone: "",
  role: "",
  company: "",
  experience: "",
  location: "",
};

const fields = [
  { name: "name", label: "Full name", placeholder: "John Doe", required: true },
  {
    name: "email",
    label: "Email address",
    placeholder: "john@email.com",
    required: true,
  },
  {
    name: "phone",
    label: "Phone number",
    placeholder: "+91 9876543210",
    required: true,
  },
  {
    name: "role",
    label: "Position applied",
    placeholder: "Frontend Developer",
    required: true,
  },
  {
    name: "company",
    label: "Previous company",
    placeholder: "Company name",
    required: true,
  },
  {
    name: "experience",
    label: "Experience (years)",
    placeholder: "3",
    required: true,
  },
  {
    name: "location",
    label: "Location",
    placeholder: "Delhi, India",
    required: true,
  },
] as const;

export default function AddCandidateModal({
  open,
  candidate,
  onClose,
  onSave,
}: Props) {
  const [form, setForm] = useState<CandidateForm>(initialForm);

  const isEditing = Boolean(candidate);

  useEffect(() => {
    if (!open) return;

    if (candidate) {
      setForm({
        name: candidate.name,
        email: candidate.email,
        phone: candidate.phone,
        role: candidate.role,
        company: candidate.company,
        experience: String(candidate.experience),
        location: candidate.location,
      });
    } else {
      setForm(initialForm);
    }
  }, [open, candidate]);

  if (!open) return null;

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    const name = form.name.trim();
    const email = form.email.trim();

    if (!name || !email) return;

    const avatar = name
      .split(/\s+/)
      .map((word) => word[0])
      .join("")
      .slice(0, 2)
      .toUpperCase();

    const updatedCandidate: Candidate = {
      id: candidate?.id ?? `CAN-${Date.now()}`,
      name,
      email,
      phone: form.phone.trim(),
      role: form.role.trim() || "Unassigned",
      company: form.company.trim() || "Not specified",
      experience: Math.max(0, Number(form.experience) || 0),
      location: form.location.trim() || "Not specified",

      // Preserve existing application information while editing.
      status: candidate?.status ?? "Applied",
      appliedDate:
        candidate?.appliedDate ?? new Date().toISOString().slice(0, 10),
      avatar,
      skills: candidate?.skills ?? [],
      matchScore: candidate?.matchScore ?? 0,
      resume: candidate?.resume,
      jobId: candidate?.jobId,
    };

    onSave(updatedCandidate);
  };

  return (
    <div
      className="fixed inset-0 z-[70] flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-zinc-800 bg-[#111114] shadow-2xl">
        <div className="flex items-center justify-between border-b border-zinc-800 p-5">
          <div className="flex items-center gap-3">
            <div className="rounded-lg bg-violet-500/10 p-2.5 text-violet-400">
              {isEditing ? <Pencil size={20} /> : <UserPlus size={20} />}
            </div>

            <div>
              <h2 className="font-semibold text-white">
                {isEditing ? "Edit candidate" : "Add candidate"}
              </h2>

              <p className="mt-1 text-xs text-zinc-500">
                {isEditing
                  ? "Update candidate information"
                  : "Enter candidate information"}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="rounded-lg p-2 text-zinc-400 hover:bg-zinc-800"
          >
            <X size={19} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 p-5">
          {fields.map((field) => (
            <div key={field.name}>
              <label className="mb-2 block text-xs font-medium text-zinc-400">
                {field.label}
                {field.required && <span className="ml-1 text-red-400">*</span>}
              </label>

              <input
                name={field.name}
                type={
                  field.name === "email"
                    ? "email"
                    : field.name === "experience"
                      ? "number"
                      : "text"
                }
                required={field.required}
                min={field.name === "experience" ? 0 : undefined}
                step={field.name === "experience" ? "0.5" : undefined}
                value={form[field.name]}
                onChange={handleChange}
                placeholder={field.placeholder}
                className="w-full rounded-lg border border-zinc-800 bg-[#09090b] px-3 py-3 text-sm text-white outline-none placeholder:text-zinc-600 focus:border-violet-500"
              />
            </div>
          ))}

          <div className="flex justify-end gap-3 border-t border-zinc-800 pt-5">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-zinc-700 px-4 py-2.5 text-sm text-zinc-300 hover:bg-zinc-800"
            >
              Cancel
            </button>

            <button
              type="submit"
              className="rounded-lg bg-violet-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-violet-500"
            >
              {isEditing ? "Save changes" : "Add candidate"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}


import { Search, SlidersHorizontal } from "lucide-react";
import type { CandidateStatus } from "../../types/candidate";

interface Props {
  search: string;
  setSearch: (value: string) => void;
  status: string;
  setStatus: (value: string) => void;
  role: string;
  setRole: (value: string) => void;
}

export default function CandidateFilters({
  search,
  setSearch,
  status,
  setStatus,
  role,
  setRole,
}: Props) {
  const statuses: (CandidateStatus | "All statuses")[] = [
    "All statuses",
    "Applied",
    "Screening",
    "Shortlisted",
    "Interview",
    "Hired",
    "Rejected",
  ];

  return (
    <div className="flex flex-col gap-3 rounded-xl border border-zinc-800 bg-[#111114] p-4 lg:flex-row lg:items-center">
      <div className="relative flex-1">
        <Search
          size={17}
          className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500"
        />

        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search by name, email or role..."
          className="w-full rounded-lg border border-zinc-800 bg-[#09090b] py-2.5 pl-10 pr-4 text-sm text-white outline-none transition placeholder:text-zinc-600 focus:border-violet-500"
        />
      </div>

      <div className="flex flex-col gap-3 sm:flex-row">
        <select
          value={status}
          onChange={(e) => setStatus(e.target.value)}
          className="rounded-lg border border-zinc-800 bg-[#09090b] px-3 py-2.5 text-sm text-zinc-300 outline-none focus:border-violet-500"
        >
          {statuses.map((item) => (
            <option key={item} value={item}>
              {item}
            </option>
          ))}
        </select>

        <select
          value={role}
          onChange={(e) => setRole(e.target.value)}
          className="rounded-lg border border-zinc-800 bg-[#09090b] px-3 py-2.5 text-sm text-zinc-300 outline-none focus:border-violet-500"
        >
          <option value="All roles">All roles</option>
          <option value="Frontend Developer">Frontend Developer</option>
          <option value="Backend Developer">Backend Developer</option>
          <option value="Product Designer">Product Designer</option>
          <option value="UI/UX Designer">UI/UX Designer</option>
          <option value="Full Stack Developer">Full Stack Developer</option>
        </select>

        <button
          onClick={() => {
            setSearch("");
            setStatus("All statuses");
            setRole("All roles");
          }}
          className="flex items-center justify-center gap-2 rounded-lg border border-zinc-800 px-3 py-2.5 text-sm text-zinc-400 transition hover:bg-zinc-800 hover:text-white"
        >
          <SlidersHorizontal size={16} />
          Reset
        </button>
      </div>
    </div>
  );
}

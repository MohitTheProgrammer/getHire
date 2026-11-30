
import { Search, SlidersHorizontal } from "lucide-react";

interface Props {
  search: string;
  setSearch: (value: string) => void;
  status: string;
  setStatus: (value: string) => void;
  round: string;
  setRound: (value: string) => void;
}

export default function InterviewFilters({
  search,
  setSearch,
  status,
  setStatus,
  round,
  setRound,
}: Props) {
  return (
    <div className="flex flex-col gap-3 rounded-xl border border-zinc-800 bg-[#111114] p-4 lg:flex-row">
      <div className="relative flex-1">
        <Search
          size={17}
          className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500"
        />

        <input
          value={search}
          onChange={e => setSearch(e.target.value)}
          placeholder="Search candidate, interviewer or job..."
          className="w-full rounded-lg border border-zinc-800 bg-[#09090b] py-2.5 pl-10 pr-4 text-sm text-white outline-none placeholder:text-zinc-600 focus:border-violet-500"
        />
      </div>

      <div className="flex flex-col gap-3 sm:flex-row">
        <select
          value={status}
          onChange={e => setStatus(e.target.value)}
          className="rounded-lg border border-zinc-800 bg-[#09090b] px-3 py-2.5 text-sm text-zinc-300 outline-none focus:border-violet-500"
        >
          <option value="All statuses">All statuses</option>
          <option value="Scheduled">Scheduled</option>
          <option value="Completed">Completed</option>
          <option value="Cancelled">Cancelled</option>
        </select>

        <select
          value={round}
          onChange={e => setRound(e.target.value)}
          className="rounded-lg border border-zinc-800 bg-[#09090b] px-3 py-2.5 text-sm text-zinc-300 outline-none focus:border-violet-500"
        >
          <option value="All rounds">All rounds</option>
          <option value="HR Round">HR Round</option>
          <option value="Technical Round">Technical Round</option>
          <option value="System Design">System Design</option>
          <option value="Managerial Round">Managerial Round</option>
          <option value="Final Round">Final Round</option>
        </select>

        <button
          onClick={() => {
            setSearch("");
            setStatus("All statuses");
            setRound("All rounds");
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


import { Plus, Users, Download } from "lucide-react";

interface Props {
  onAdd: () => void;
  onExport: () => void;
}

export default function CandidateHeader({ onAdd, onExport }: Props) {
  return (
    <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
      <div>
        <div className="mb-2 flex items-center gap-2 text-xs text-zinc-500">
          <Users size={14} />
          Recruitment / Candidates
        </div>

        <h1 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">
          Candidates
        </h1>

        <p className="mt-2 text-sm text-zinc-400">
          Discover, manage and track your talent pipeline.
        </p>
      </div>

      <div className="flex gap-2">
        <button
          type="button"
          onClick={onExport}
          className="flex items-center gap-2 rounded-lg border border-zinc-800 px-4 py-2.5 text-sm text-zinc-300 transition hover:bg-zinc-800"
        >
          <Download size={16} />
          <span className="hidden sm:inline">Export</span>
        </button>

        <button
          onClick={onAdd}
          className="flex items-center gap-2 rounded-lg bg-violet-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-violet-500"
        >
          <Plus size={17} />
          Add candidate
        </button>
      </div>
    </div>
  );
}

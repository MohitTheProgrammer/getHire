
import { Plus, BriefcaseBusiness } from "lucide-react";

interface Props {
  onCreate: () => void;
}

export default function JobHeader({ onCreate }: Props) {
  return (
    <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
      <div>
        <div className="mb-2 flex items-center gap-2 text-xs text-zinc-500">
          <BriefcaseBusiness size={14} />
          Recruitment / Jobs
        </div>

        <h1 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">
          Job openings
        </h1>

        <p className="mt-2 text-sm text-zinc-400">
          Create, manage and track your hiring opportunities.
        </p>
      </div>

      <button
        onClick={onCreate}
        className="flex w-fit items-center gap-2 rounded-lg bg-violet-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-violet-500"
      >
        <Plus size={17} />
        Create job
      </button>
    </div>
  );
}

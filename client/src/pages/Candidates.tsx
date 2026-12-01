import { useMemo, useState } from "react";
import { LayoutGrid, List } from "lucide-react";

import type { Candidate, CandidateStatus } from "../types/candidate";

import { useAppData } from "../context/AppDataContext";
import { useToast } from "../components/common/ToastProvider";

import CandidateHeader from "../components/candidates/CandidateHeader";
import CandidateStats from "../components/candidates/CandidateStats";
import CandidateFilters from "../components/candidates/CandidateFilters";
import CandidateTable from "../components/candidates/CandidateTable";
import CandidatePipeline from "../components/candidates/CandidatePipeline";
import CandidateDetails from "../components/candidates/CandidateDetails";
import AddCandidateModal from "../components/candidates/AddCandidateModal";

type ViewMode = "table" | "pipeline";

export default function Candidates() {
  const { candidates, setCandidates } = useAppData();
   const { showToast } = useToast();

  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("All statuses");
  const [role, setRole] = useState("All roles");

  const [view, setView] = useState<ViewMode>("table");

  const [selectedCandidate, setSelectedCandidate] = useState<Candidate | null>(
    null,
  );

  const [addModalOpen, setAddModalOpen] = useState(false);

  // Search and filter
  const filteredCandidates = useMemo(() => {
    return candidates.filter((candidate) => {
      const query = search.toLowerCase().trim();

      const matchesSearch =
        candidate.name.toLowerCase().includes(query) ||
        candidate.email.toLowerCase().includes(query) ||
        candidate.role.toLowerCase().includes(query);

      const matchesStatus =
        status === "All statuses" || candidate.status === status;

      const matchesRole = role === "All roles" || candidate.role.includes(role);

      return matchesSearch && matchesStatus && matchesRole;
    });
  }, [candidates, search, status, role]);

  // Add candidate
  const handleAddCandidate = (candidate: Candidate) => {
    setCandidates((previous) => [candidate, ...previous]);
    setAddModalOpen(false);
    showToast("Candidate added successfully!", "success");
  };

  // Update candidate
  const handleStatusChange = (id: string, newStatus: CandidateStatus) => {
    setCandidates((previous) =>
      previous.map((candidate) =>
        candidate.id === id ? { ...candidate, status: newStatus } : candidate,
      ),
    );

    setSelectedCandidate((previous) =>
      previous?.id === id ? { ...previous, status: newStatus } : previous,
    );
  };

  return (
    <div className="space-y-7">
      <CandidateHeader onAdd={() => setAddModalOpen(true)} />

      <CandidateStats candidates={candidates} />

      <CandidateFilters
        search={search}
        setSearch={setSearch}
        status={status}
        setStatus={setStatus}
        role={role}
        setRole={setRole}
      />

      {/* View switcher */}
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-sm font-semibold text-white">
            Recruitment pipeline
          </h2>

          <p className="mt-1 text-xs text-zinc-500">
            {filteredCandidates.length} candidates found
          </p>
        </div>

        <div className="inline-flex w-fit items-center gap-1 rounded-lg border border-zinc-800 bg-[#111114] p-1">
          <button
            onClick={() => setView("table")}
            className={`flex items-center gap-2 rounded-md px-3 py-2 text-xs font-medium transition ${
              view === "table"
                ? "bg-violet-600 text-white shadow-lg"
                : "text-zinc-400 hover:text-white"
            }`}
          >
            <List size={15} />
            Table
          </button>

          <button
            onClick={() => setView("pipeline")}
            className={`flex items-center gap-2 rounded-md px-3 py-2 text-xs font-medium transition ${
              view === "pipeline"
                ? "bg-violet-600 text-white shadow-lg"
                : "text-zinc-400 hover:text-white"
            }`}
          >
            <LayoutGrid size={15} />
            Pipeline
          </button>
        </div>
      </div>

      {/* Main view */}
      {view === "table" ? (
        <CandidateTable
          candidates={filteredCandidates}
          onSelect={setSelectedCandidate}
          onStatusChange={handleStatusChange}
        />
      ) : (
        <CandidatePipeline
          candidates={filteredCandidates}
          onSelect={setSelectedCandidate}
          onStatusChange={handleStatusChange}
        />
      )}

      {/* Candidate profile */}
      <CandidateDetails
        candidate={selectedCandidate}
        onClose={() => setSelectedCandidate(null)}
        onStatusChange={handleStatusChange}
      />

      {/* Add candidate */}
      <AddCandidateModal
        open={addModalOpen}
        onClose={() => setAddModalOpen(false)}
        onAdd={handleAddCandidate}
      />
    </div>
  );
}

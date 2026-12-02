import { useMemo, useState } from "react";
import { LayoutGrid, List } from "lucide-react";

import type { Candidate, CandidateStatus } from "../types/candidate";

import { useAppData } from "../context/AppDataContext";
import { useToast } from "../components/common/ToastProvider";

import ConfirmDialog from "../components/common/ConfirmDialog";

import CandidateHeader from "../components/candidates/CandidateHeader";
import CandidateStats from "../components/candidates/CandidateStats";
import CandidateFilters from "../components/candidates/CandidateFilters";
import CandidateTable from "../components/candidates/CandidateTable";
import CandidatePipeline from "../components/candidates/CandidatePipeline";
import CandidateDetails from "../components/candidates/CandidateDetails";
import AddCandidateModal from "../components/candidates/AddCandidateModal";

type ViewMode = "table" | "pipeline";

export default function Candidates() {
  const { candidates, setCandidates, setInterviews } = useAppData();

  const { showToast } = useToast();

  const [deleteCandidateId, setDeleteCandidateId] = useState<string | null>(
    null,
  );
  const [editingCandidate, setEditingCandidate] = useState<Candidate | null>(
    null,
  );

  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("All statuses");
  const [role, setRole] = useState("All roles");

  const [view, setView] = useState<ViewMode>("table");

  const [selectedCandidate, setSelectedCandidate] = useState<Candidate | null>(
    null,
  );

  const [addModalOpen, setAddModalOpen] = useState(false);

  // Search and filter candidates
  const filteredCandidates = useMemo(() => {
    const query = search.toLowerCase().trim();

    return candidates.filter((candidate) => {
      const matchesSearch =
        candidate.name.toLowerCase().includes(query) ||
        candidate.email.toLowerCase().includes(query) ||
        candidate.role.toLowerCase().includes(query) ||
        candidate.location.toLowerCase().includes(query);

      const matchesStatus =
        status === "All statuses" || candidate.status === status;

      const matchesRole =
        role === "All roles" ||
        candidate.role.toLowerCase().includes(role.toLowerCase());

      return matchesSearch && matchesStatus && matchesRole;
    });
  }, [candidates, search, status, role]);

  // Add candidate
  const handleSaveCandidate = (candidate: Candidate) => {
    if (editingCandidate) {
      setCandidates((previous) =>
        previous.map((item) => (item.id === candidate.id ? candidate : item)),
      );

      setSelectedCandidate((previous) =>
        previous?.id === candidate.id ? candidate : previous,
      );

      showToast("Candidate updated successfully!", "success");
    } else {
      setCandidates((previous) => [candidate, ...previous]);

      showToast("Candidate added successfully!", "success");
    }

    setAddModalOpen(false);
    setEditingCandidate(null);
  };

  const handleOpenAdd = () => {
    setEditingCandidate(null);
    setAddModalOpen(true);
  };

  const handleOpenEdit = (candidate: Candidate) => {
    setEditingCandidate(candidate);
    setAddModalOpen(true);
  };

  // Update candidate status
  const handleStatusChange = (id: string, newStatus: CandidateStatus) => {
    setCandidates((previous) =>
      previous.map((candidate) =>
        candidate.id === id ? { ...candidate, status: newStatus } : candidate,
      ),
    );

    setSelectedCandidate((previous) =>
      previous?.id === id ? { ...previous, status: newStatus } : previous,
    );

    showToast(`Candidate status updated to ${newStatus}.`, "success");
  };

  // Request candidate deletion
  const handleRequestDelete = (id: string) => {
    setDeleteCandidateId(id);
  };

  // Delete candidate and associated interviews
  const handleDeleteCandidate = () => {
    if (!deleteCandidateId) return;

    const id = deleteCandidateId;

    setCandidates((previous) =>
      previous.filter((candidate) => candidate.id !== id),
    );

    setInterviews((previous) =>
      previous.filter((interview) => interview.candidateId !== id),
    );

    setSelectedCandidate((previous) => (previous?.id === id ? null : previous));

    setDeleteCandidateId(null);

    showToast(
      "Candidate and associated interviews deleted successfully.",
      "success",
    );
  };

  // Export filtered candidates to CSV
  const handleExportCandidates = () => {
    if (filteredCandidates.length === 0) {
      showToast("There are no candidates to export.", "warning");
      return;
    }

    const headers = [
      "Candidate ID",
      "Name",
      "Email",
      "Phone",
      "Role",
      "Company",
      "Experience",
      "Location",
      "Status",
      "Applied Date",
      "Match Score",
    ];

    const rows = filteredCandidates.map((candidate) => [
      candidate.id,
      candidate.name,
      candidate.email,
      candidate.phone,
      candidate.role,
      candidate.company,
      candidate.experience,
      candidate.location,
      candidate.status,
      candidate.appliedDate,
      candidate.matchScore,
    ]);

    const escapeCsv = (value: unknown) =>
      `"${String(value ?? "").replace(/"/g, '""')}"`;

    const csv = [headers, ...rows]
      .map((row) => row.map(escapeCsv).join(","))
      .join("\r\n");

    const blob = new Blob(["\uFEFF" + csv], {
      type: "text/csv;charset=utf-8;",
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = "gethire-candidates.csv";

    document.body.appendChild(link);
    link.click();
    link.remove();

    URL.revokeObjectURL(url);

    showToast(
      `${filteredCandidates.length} candidates exported successfully.`,
      "success",
    );
  };

  return (
    <div className="space-y-7">
      {/* Page header */}
      <CandidateHeader
        onAdd={handleOpenAdd}
        onExport={handleExportCandidates}
      />

      {/* Candidate overview */}
      <CandidateStats candidates={candidates} />

      {/* Search and filters */}
      <CandidateFilters
        search={search}
        setSearch={setSearch}
        status={status}
        setStatus={setStatus}
        role={role}
        setRole={setRole}
      />

      {/* Recruitment pipeline heading */}
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-sm font-semibold text-white">
            Recruitment pipeline
          </h2>

          <p className="mt-1 text-xs text-zinc-500">
            {filteredCandidates.length}{" "}
            {filteredCandidates.length === 1 ? "candidate" : "candidates"} found
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* View switcher */}
          <div className="inline-flex w-fit items-center gap-1 rounded-lg border border-zinc-800 bg-[#111114] p-1">
            <button
              type="button"
              onClick={() => setView("table")}
              aria-pressed={view === "table"}
              className={`flex items-center gap-2 rounded-md px-3 py-2 text-xs font-medium transition ${
                view === "table"
                  ? "bg-violet-600 text-white shadow-lg"
                  : "text-zinc-400 hover:bg-zinc-800 hover:text-white"
              }`}
            >
              <List size={15} />
              Table
            </button>

            <button
              type="button"
              onClick={() => setView("pipeline")}
              aria-pressed={view === "pipeline"}
              className={`flex items-center gap-2 rounded-md px-3 py-2 text-xs font-medium transition ${
                view === "pipeline"
                  ? "bg-violet-600 text-white shadow-lg"
                  : "text-zinc-400 hover:bg-zinc-800 hover:text-white"
              }`}
            >
              <LayoutGrid size={15} />
              Pipeline
            </button>
          </div>
        </div>
      </div>

      {/* Main candidate view */}
      {view === "table" ? (
        <CandidateTable
          candidates={filteredCandidates}
          onSelect={setSelectedCandidate}
          onStatusChange={handleStatusChange}
          onDeleteCandidate={handleRequestDelete}
          onEditCandidate={handleOpenEdit}
        />
      ) : (
        <CandidatePipeline
          candidates={filteredCandidates}
          onSelect={setSelectedCandidate}
          onStatusChange={handleStatusChange}
        />
      )}

      {/* Candidate details */}
      <CandidateDetails
        candidate={selectedCandidate}
        onClose={() => setSelectedCandidate(null)}
        onStatusChange={handleStatusChange}
        onEdit={handleOpenEdit}
      />

      {/* Add candidate modal */}
      <AddCandidateModal
        open={addModalOpen}
        candidate={editingCandidate}
        onClose={() => {
          setAddModalOpen(false);
          setEditingCandidate(null);
        }}
        onSave={handleSaveCandidate}
      />

      {/* Delete confirmation */}
      <ConfirmDialog
        isOpen={deleteCandidateId !== null}
        onClose={() => setDeleteCandidateId(null)}
        onConfirm={handleDeleteCandidate}
        title="Delete candidate?"
        description="This candidate and their associated interviews will be removed from your current workspace. This action cannot be undone."
        confirmText="Delete candidate"
      />
    </div>
  );
}

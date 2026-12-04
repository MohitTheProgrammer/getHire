import { useCallback, useEffect, useMemo, useState } from "react";
import { LayoutGrid, List } from "lucide-react";
import axios from "axios";

import type { Candidate, CandidateStatus } from "../types/candidate";

import { useAppData } from "../context/AppDataContext";
import { useToast } from "../components/common/ToastProvider";

import {
  getCandidates,
  createCandidate,
  updateCandidate,
  deleteCandidate,
} from "../services/candidateService";

import ConfirmDialog from "../components/common/ConfirmDialog";
import LoadingSpinner from "../components/common/LoadingSpinner";
import ErrorState from "../components/common/ErrorState";

import CandidateHeader from "../components/candidates/CandidateHeader";
import CandidateStats from "../components/candidates/CandidateStats";
import CandidateFilters from "../components/candidates/CandidateFilters";
import CandidateTable from "../components/candidates/CandidateTable";
import CandidatePipeline from "../components/candidates/CandidatePipeline";
import CandidateDetails from "../components/candidates/CandidateDetails";
import AddCandidateModal from "../components/candidates/AddCandidateModal";

type ViewMode = "table" | "pipeline";

function getErrorMessage(error: unknown, fallback: string) {
  if (axios.isAxiosError(error)) {
    return error.response?.data?.message || fallback;
  }

  return fallback;
}

export default function Candidates() {
  const { candidates, setCandidates, setInterviews } = useAppData();
  const { showToast } = useToast();

  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");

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

  // Fetch candidates from the backend.
  const loadCandidates = useCallback(async () => {
    setLoading(true);
    setLoadError("");

    try {
      const data = await getCandidates();
      setCandidates(data);
    } catch (error) {
      const message = getErrorMessage(
        error,
        "Unable to load candidates. Please try again.",
      );

      setLoadError(message);
    } finally {
      setLoading(false);
    }
  }, [setCandidates]);

  useEffect(() => {
    void loadCandidates();
  }, [loadCandidates]);

  // Search and filter candidates.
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

  // Create or update a candidate.
  const handleSaveCandidate = async (candidate: Candidate) => {
    try {
      let savedCandidate: Candidate;

      if (editingCandidate) {
        savedCandidate = await updateCandidate(candidate.id, candidate);

        setCandidates((previous) =>
          previous.map((item) =>
            item.id === savedCandidate.id ? savedCandidate : item,
          ),
        );

        setSelectedCandidate((previous) =>
          previous?.id === savedCandidate.id ? savedCandidate : previous,
        );

        showToast("Candidate updated successfully!", "success");
      } else {
        savedCandidate = await createCandidate(candidate);

        setCandidates((previous) => [savedCandidate, ...previous]);

        showToast("Candidate added successfully!", "success");
      }

      setAddModalOpen(false);
      setEditingCandidate(null);
    } catch (error) {
      showToast(getErrorMessage(error, "Unable to save candidate."), "error");
    }
  };

  const handleOpenAdd = () => {
    setEditingCandidate(null);
    setAddModalOpen(true);
  };

  const handleOpenEdit = (candidate: Candidate) => {
    setEditingCandidate(candidate);
    setAddModalOpen(true);
  };

  // Update candidate status in the backend.
  const handleStatusChange = async (id: string, newStatus: CandidateStatus) => {
    try {
      const updatedCandidate = await updateCandidate(id, {
        status: newStatus,
      });

      setCandidates((previous) =>
        previous.map((candidate) =>
          candidate.id === id ? updatedCandidate : candidate,
        ),
      );

      setSelectedCandidate((previous) =>
        previous?.id === id ? updatedCandidate : previous,
      );

      showToast(`Candidate status updated to ${newStatus}.`, "success");
    } catch (error) {
      showToast(
        getErrorMessage(error, "Unable to update candidate status."),
        "error",
      );
    }
  };

  // Request candidate deletion.
  const handleRequestDelete = (id: string) => {
    setDeleteCandidateId(id);
  };

  // Delete candidate from the backend.
  const handleDeleteCandidate = async () => {
    if (!deleteCandidateId) return;

    const id = deleteCandidateId;

    try {
      await deleteCandidate(id);

      setCandidates((previous) =>
        previous.filter((candidate) => candidate.id !== id),
      );

      setInterviews((previous) =>
        previous.filter((interview) => interview.candidateId !== id),
      );

      setSelectedCandidate((previous) =>
        previous?.id === id ? null : previous,
      );

      setDeleteCandidateId(null);

      showToast("Candidate deleted successfully.", "success");
    } catch (error) {
      showToast(getErrorMessage(error, "Unable to delete candidate."), "error");
    }
  };

  // Export filtered candidates to CSV.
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
      <CandidateHeader
        onAdd={handleOpenAdd}
        onExport={handleExportCandidates}
      />

      {loading ? (
        <LoadingSpinner label="Loading candidates..." />
      ) : loadError ? (
        <ErrorState
          title="Couldn't load candidates"
          description={loadError}
          onRetry={() => void loadCandidates()}
        />
      ) : (
        <>
          <CandidateStats candidates={candidates} />

          <CandidateFilters
            search={search}
            setSearch={setSearch}
            status={status}
            setStatus={setStatus}
            role={role}
            setRole={setRole}
          />

          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
            <div>
              <h2 className="text-sm font-semibold text-white">
                Recruitment pipeline
              </h2>

              <p className="mt-1 text-xs text-zinc-500">
                {filteredCandidates.length}{" "}
                {filteredCandidates.length === 1 ? "candidate" : "candidates"}{" "}
                found
              </p>
            </div>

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

          <CandidateDetails
            candidate={selectedCandidate}
            onClose={() => setSelectedCandidate(null)}
            onStatusChange={handleStatusChange}
            onEdit={handleOpenEdit}
          />
        </>
      )}

      <AddCandidateModal
        open={addModalOpen}
        candidate={editingCandidate}
        onClose={() => {
          setAddModalOpen(false);
          setEditingCandidate(null);
        }}
        onSave={handleSaveCandidate}
      />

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

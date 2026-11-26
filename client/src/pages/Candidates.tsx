
import { useMemo, useState } from "react";

import type {
  Candidate,
  CandidateStatus,
} from "../types/candidate";

import { initialCandidates } from "../data/candidates";

import CandidateHeader from "../components/candidates/CandidateHeader";
import CandidateStats from "../components/candidates/CandidateStats";
import CandidateFilters from "../components/candidates/CandidateFilters";
import CandidateTable from "../components/candidates/CandidateTable";
import CandidateDetails from "../components/candidates/CandidateDetails";
import AddCandidateModal from "../components/candidates/AddCandidateModal";

export default function Candidates() {
  const [candidates, setCandidates] =
    useState<Candidate[]>(initialCandidates);

  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("All statuses");
  const [role, setRole] = useState("All roles");

  const [selectedCandidate, setSelectedCandidate] =
    useState<Candidate | null>(null);

  const [addModalOpen, setAddModalOpen] = useState(false);

  // Search and filter candidates
  const filteredCandidates = useMemo(() => {
    return candidates.filter((candidate) => {
      const query = search.toLowerCase();

      const matchesSearch =
        candidate.name.toLowerCase().includes(query) ||
        candidate.email.toLowerCase().includes(query) ||
        candidate.role.toLowerCase().includes(query);

      const matchesStatus =
        status === "All statuses" ||
        candidate.status === status;

      const matchesRole =
        role === "All roles" ||
        candidate.role.includes(role);

      return matchesSearch && matchesStatus && matchesRole;
    });
  }, [candidates, search, status, role]);

  // Add candidate
  const handleAddCandidate = (candidate: Candidate) => {
    setCandidates((previous) => [candidate, ...previous]);
    setAddModalOpen(false);
  };

  // Update candidate status
  const handleStatusChange = (
    id: string,
    newStatus: CandidateStatus
  ) => {
    setCandidates((previous) =>
      previous.map((candidate) =>
        candidate.id === id
          ? { ...candidate, status: newStatus }
          : candidate
      )
    );

    setSelectedCandidate((previous) =>
      previous?.id === id
        ? { ...previous, status: newStatus }
        : previous
    );
  };

  return (
    <div className="space-y-7">
      <CandidateHeader
        onAdd={() => setAddModalOpen(true)}
      />

      <CandidateStats candidates={candidates} />

      <CandidateFilters
        search={search}
        setSearch={setSearch}
        status={status}
        setStatus={setStatus}
        role={role}
        setRole={setRole}
      />

      <CandidateTable
        candidates={filteredCandidates}
        onSelect={setSelectedCandidate}
        onStatusChange={handleStatusChange}
      />

      <CandidateDetails
        candidate={selectedCandidate}
        onClose={() => setSelectedCandidate(null)}
        onStatusChange={handleStatusChange}
      />

      <AddCandidateModal
        open={addModalOpen}
        onClose={() => setAddModalOpen(false)}
        onAdd={handleAddCandidate}
      />
    </div>
  );
}

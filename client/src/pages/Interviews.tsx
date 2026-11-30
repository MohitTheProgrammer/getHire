import { useMemo, useState } from "react";
import { CalendarDays, List } from "lucide-react";

import type { Interview, InterviewStatus } from "../types/interview";

import { initialCandidates } from "../data/candidates";
import { initialJobs } from "../data/jobs";

import { useAppData } from "../context/AppDataContext";

// Inside Interviews component:

import InterviewHeader from "../components/interviews/InterviewHeader";
import InterviewStats from "../components/interviews/InterviewStats";
import InterviewFilters from "../components/interviews/InterviewFilters";
import InterviewTable from "../components/interviews/InterviewTable";
import InterviewCalendar from "../components/interviews/InterviewCalendar";
import InterviewModal from "../components/interviews/InterviewModal";
import InterviewDetails from "../components/interviews/InterviewDetails";

type ViewMode = "list" | "calendar";

export default function Interviews() {
  const { interviews, setInterviews, candidates, jobs } = useAppData();

  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("All statuses");
  const [round, setRound] = useState("All rounds");

  const [view, setView] = useState<ViewMode>("list");

  const [modalOpen, setModalOpen] = useState(false);

  const [selectedInterview, setSelectedInterview] = useState<Interview | null>(
    null,
  );

  // Search and filters
  const filteredInterviews = useMemo(() => {
    const query = search.toLowerCase().trim();

    return interviews.filter((interview) => {
      const matchesSearch =
        interview.candidateName.toLowerCase().includes(query) ||
        interview.candidateEmail.toLowerCase().includes(query) ||
        interview.jobTitle.toLowerCase().includes(query) ||
        interview.interviewer.toLowerCase().includes(query);

      const matchesStatus =
        status === "All statuses" || interview.status === status;

      const matchesRound = round === "All rounds" || interview.round === round;

      return matchesSearch && matchesStatus && matchesRound;
    });
  }, [interviews, search, status, round]);

  // Create interview
  const handleCreate = (interview: Interview) => {
    setInterviews((previous) => [interview, ...previous]);
    setModalOpen(false);
  };

  // Update interview
  const handleUpdate = (updatedInterview: Interview) => {
    setInterviews((previous) =>
      previous.map((interview) =>
        interview.id === updatedInterview.id ? updatedInterview : interview,
      ),
    );

    setSelectedInterview(updatedInterview);
  };

  // Update interview status
  const handleStatusChange = (id: string, newStatus: InterviewStatus) => {
    setInterviews((previous) =>
      previous.map((interview) =>
        interview.id === id ? { ...interview, status: newStatus } : interview,
      ),
    );

    setSelectedInterview((previous) =>
      previous?.id === id ? { ...previous, status: newStatus } : previous,
    );
  };

  return (
    <div className="space-y-7">
      <InterviewHeader onSchedule={() => setModalOpen(true)} />

      <InterviewStats interviews={interviews} />

      <InterviewFilters
        search={search}
        setSearch={setSearch}
        status={status}
        setStatus={setStatus}
        round={round}
        setRound={setRound}
      />

      {/* View selector */}
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-sm font-semibold text-white">
            Interview schedule
          </h2>

          <p className="mt-1 text-xs text-zinc-500">
            {filteredInterviews.length} interviews found
          </p>
        </div>

        <div className="inline-flex w-fit items-center gap-1 rounded-lg border border-zinc-800 bg-[#111114] p-1">
          <button
            onClick={() => setView("list")}
            className={`flex items-center gap-2 rounded-md px-3 py-2 text-xs font-medium transition ${
              view === "list"
                ? "bg-violet-600 text-white"
                : "text-zinc-400 hover:text-white"
            }`}
          >
            <List size={15} />
            List
          </button>

          <button
            onClick={() => setView("calendar")}
            className={`flex items-center gap-2 rounded-md px-3 py-2 text-xs font-medium transition ${
              view === "calendar"
                ? "bg-violet-600 text-white"
                : "text-zinc-400 hover:text-white"
            }`}
          >
            <CalendarDays size={15} />
            Calendar
          </button>
        </div>
      </div>

      {/* Main view */}
      {view === "list" ? (
        <InterviewTable
          interviews={filteredInterviews}
          onSelect={setSelectedInterview}
          onStatusChange={handleStatusChange}
        />
      ) : (
        <InterviewCalendar
          interviews={filteredInterviews}
          onSelect={setSelectedInterview}
        />
      )}

      {/* Schedule modal */}
      <InterviewModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        onSave={handleCreate}
        candidates={initialCandidates}
        jobs={initialJobs}
      />

      {/* Details and feedback drawer */}
      <InterviewDetails
        interview={selectedInterview}
        onClose={() => setSelectedInterview(null)}
        onUpdate={handleUpdate}
      />
    </div>
  );
}

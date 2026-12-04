import { useCallback, useEffect, useMemo, useState } from "react";
import axios from "axios";
import { CalendarDays, List } from "lucide-react";

import type { Interview, InterviewStatus } from "../types/interview";

import { useAppData } from "../context/AppDataContext";
import { useToast } from "../components/common/ToastProvider";

import {
  getInterviews,
  createInterview,
  updateInterview,
} from "../services/interviewService";

import { getCandidates } from "../services/candidateService";
import { getJobs } from "../services/jobService";

import InterviewHeader from "../components/interviews/InterviewHeader";
import InterviewStats from "../components/interviews/InterviewStats";
import InterviewFilters from "../components/interviews/InterviewFilters";
import InterviewTable from "../components/interviews/InterviewTable";
import InterviewCalendar from "../components/interviews/InterviewCalendar";
import InterviewModal from "../components/interviews/InterviewModal";
import InterviewDetails from "../components/interviews/InterviewDetails";

import LoadingSpinner from "../components/common/LoadingSpinner";
import ErrorState from "../components/common/ErrorState";

type ViewMode = "list" | "calendar";

function getErrorMessage(error: unknown, fallback: string): string {
  if (axios.isAxiosError(error)) {
    return error.response?.data?.message || fallback;
  }

  return fallback;
}

export default function Interviews() {
  const {
    candidates,
    setCandidates,
    jobs,
    setJobs,
    interviews,
    setInterviews,
  } = useAppData();

  const { showToast } = useToast();

  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("All statuses");
  const [round, setRound] = useState("All rounds");

  const [view, setView] = useState<ViewMode>("list");
  const [modalOpen, setModalOpen] = useState(false);

  const [selectedInterview, setSelectedInterview] = useState<Interview | null>(
    null,
  );

  // Fetch interviews, candidates, and jobs from MongoDB.
  const loadInterviews = useCallback(async () => {
    try {
      setLoading(true);
      setLoadError(null);

      const [interviewData, candidateData, jobData] = await Promise.all([
        getInterviews(),
        getCandidates(),
        getJobs(),
      ]);

      setInterviews(interviewData);
      setCandidates(candidateData);
      setJobs(jobData);
    } catch (error) {
      setLoadError(getErrorMessage(error, "Unable to load interview data."));
    } finally {
      setLoading(false);
    }
  }, [setInterviews, setCandidates, setJobs]);

  useEffect(() => {
    void loadInterviews();
  }, [loadInterviews]);

  // Search and filters.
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

  // Create interview.
  const handleCreate = async (interview: Interview) => {
    try {
      const createdInterview = await createInterview(interview);

      setInterviews((previous) => [createdInterview, ...previous]);
      setModalOpen(false);

      showToast("Interview scheduled successfully.", "success");
    } catch (error) {
      showToast(
        getErrorMessage(error, "Unable to schedule interview."),
        "error",
      );
    }
  };

  // Update interview.
  const handleUpdate = async (updatedInterview: Interview) => {
    try {
      const savedInterview = await updateInterview(
        updatedInterview.id,
        updatedInterview,
      );

      setInterviews((previous) =>
        previous.map((interview) =>
          interview.id === savedInterview.id ? savedInterview : interview,
        ),
      );

      setSelectedInterview(savedInterview);

      showToast("Interview updated successfully.", "success");
    } catch (error) {
      showToast(getErrorMessage(error, "Unable to update interview."), "error");
    }
  };

  // Update interview status.
  const handleStatusChange = async (id: string, newStatus: InterviewStatus) => {
    try {
      const updatedInterview = await updateInterview(id, {
        status: newStatus,
      });

      setInterviews((previous) =>
        previous.map((interview) =>
          interview.id === id ? updatedInterview : interview,
        ),
      );

      setSelectedInterview((previous) =>
        previous?.id === id ? updatedInterview : previous,
      );

      showToast(`Interview status changed to ${newStatus}.`, "success");
    } catch (error) {
      showToast(
        getErrorMessage(error, "Unable to update interview status."),
        "error",
      );
    }
  };

  return (
    <div className="space-y-7">
      <InterviewHeader onSchedule={() => setModalOpen(true)} />

      {loading ? (
        <LoadingSpinner label="Loading interviews..." />
      ) : loadError ? (
        <ErrorState
          title="Unable to load interviews"
          description={loadError}
          onRetry={loadInterviews}
        />
      ) : (
        <>
          <InterviewStats interviews={interviews} />

          <InterviewFilters
            search={search}
            setSearch={setSearch}
            status={status}
            setStatus={setStatus}
            round={round}
            setRound={setRound}
          />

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
                type="button"
                onClick={() => setView("list")}
                aria-pressed={view === "list"}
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
                type="button"
                onClick={() => setView("calendar")}
                aria-pressed={view === "calendar"}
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
        </>
      )}

      <InterviewModal
        key={modalOpen ? "open" : "closed"}
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        onSave={handleCreate}
        candidates={candidates}
        jobs={jobs}
      />

      <InterviewDetails
        key={selectedInterview?.id ?? "no-interview"}
        interview={selectedInterview}
        onClose={() => setSelectedInterview(null)}
        onUpdate={handleUpdate}
      />
    </div>
  );
}

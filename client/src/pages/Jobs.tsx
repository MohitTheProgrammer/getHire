import { useCallback, useEffect, useMemo, useState } from "react";
import axios from "axios";

import { useAppData } from "../context/AppDataContext";
import type { Job, JobStatus } from "../types/job";

import {
  getJobs,
  createJob,
  updateJob,
  deleteJob,
} from "../services/jobService";

import JobFilters from "../components/jobs/JobFilters";
import JobHeader from "../components/jobs/JobHeader";
import JobModal from "../components/jobs/JobModal";
import JobStats from "../components/jobs/jobStats";
import JobTable from "../components/jobs/JobTable";
import ConfirmDialog from "../components/common/ConfirmDialog";
import LoadingSpinner from "../components/common/LoadingSpinner";
import ErrorState from "../components/common/ErrorState";

import { useToast } from "../components/common/ToastProvider";

function getErrorMessage(error: unknown, fallback: string): string {
  if (axios.isAxiosError(error)) {
    return error.response?.data?.message || fallback;
  }

  return fallback;
}

export default function Jobs() {
  const { jobs, setJobs } = useAppData();
  const { showToast } = useToast();

  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("All statuses");
  const [department, setDepartment] = useState("All departments");

  const [modalOpen, setModalOpen] = useState(false);
  const [selectedJob, setSelectedJob] = useState<Job | null>(null);
  const [deleteJobId, setDeleteJobId] = useState<string | null>(null);

  // Fetch jobs from the backend
  const loadJobs = useCallback(async () => {
    try {
      setLoading(true);
      setLoadError(null);

      const data = await getJobs();
      setJobs(data);
    } catch (error) {
      const message = getErrorMessage(error, "Unable to load jobs.");
      setLoadError(message);
    } finally {
      setLoading(false);
    }
  }, [setJobs]);

  useEffect(() => {
    void loadJobs();
  }, [loadJobs]);

  // Search and filters
  const filteredJobs = useMemo(() => {
    const query = search.toLowerCase().trim();

    return jobs.filter((job) => {
      const matchesSearch =
        job.title.toLowerCase().includes(query) ||
        job.location.toLowerCase().includes(query) ||
        job.id.toLowerCase().includes(query);

      const matchesStatus = status === "All statuses" || job.status === status;

      const matchesDepartment =
        department === "All departments" || job.department === department;

      return matchesSearch && matchesStatus && matchesDepartment;
    });
  }, [jobs, search, status, department]);

  // Open create modal
  const handleCreate = () => {
    setSelectedJob(null);
    setModalOpen(true);
  };

  // Create or update job
  const handleSave = async (job: Job) => {
    try {
      if (selectedJob) {
        const updatedJob = await updateJob(selectedJob.id, job);

        setJobs((previous) =>
          previous.map((item) =>
            item.id === updatedJob.id ? updatedJob : item,
          ),
        );

        showToast("Job updated successfully.", "success");
      } else {
        const newJob = await createJob(job);

        setJobs((previous) => [newJob, ...previous]);

        showToast("Job created successfully.", "success");
      }

      setModalOpen(false);
      setSelectedJob(null);
    } catch (error) {
      showToast(getErrorMessage(error, "Unable to save job."), "error");
    }
  };

  // Edit job
  const handleEdit = (job: Job) => {
    setSelectedJob(job);
    setModalOpen(true);
  };

  // Update job status
  const handleStatusChange = async (id: string, newStatus: JobStatus) => {
    try {
      const updatedJob = await updateJob(id, { status: newStatus });

      setJobs((previous) =>
        previous.map((job) => (job.id === id ? updatedJob : job)),
      );

      showToast(`Job status changed to ${newStatus}.`, "success");
    } catch (error) {
      showToast(
        getErrorMessage(error, "Unable to update job status."),
        "error",
      );
    }
  };

  // Delete job
  const handleDelete = async () => {
    if (!deleteJobId) return;

    try {
      await deleteJob(deleteJobId);

      setJobs((previous) => previous.filter((job) => job.id !== deleteJobId));

      setDeleteJobId(null);

      showToast("Job opening deleted successfully.", "success");
    } catch (error) {
      showToast(getErrorMessage(error, "Unable to delete job."), "error");
    }
  };

  return (
    <div className="space-y-7">
      <JobHeader onCreate={handleCreate} />

      {loading ? (
        <LoadingSpinner label="Loading job openings..." />
      ) : loadError ? (
        <ErrorState
          title="Unable to load jobs"
          description={loadError}
          onRetry={loadJobs}
        />
      ) : (
        <>
          <JobStats jobs={jobs} />

          <JobFilters
            search={search}
            setSearch={setSearch}
            status={status}
            setStatus={setStatus}
            department={department}
            setDepartment={setDepartment}
          />

          <JobTable
            jobs={filteredJobs}
            onEdit={handleEdit}
            onStatusChange={handleStatusChange}
            onDelete={setDeleteJobId}
          />
        </>
      )}

      <JobModal
        key={`${modalOpen ? "open" : "closed"}-${selectedJob?.id ?? "new"}`}
        open={modalOpen}
        job={selectedJob}
        onClose={() => {
          setModalOpen(false);
          setSelectedJob(null);
        }}
        onSave={handleSave}
      />

      <ConfirmDialog
        isOpen={deleteJobId !== null}
        onClose={() => setDeleteJobId(null)}
        onConfirm={handleDelete}
        title="Delete job opening?"
        description={`${
          jobs.find((job) => job.id === deleteJobId)?.title ?? "This job"
        } will be removed from your workspace. Associated candidates and interviews will be preserved without this job reference.`}
        confirmText="Delete job"
      />
    </div>
  );
}

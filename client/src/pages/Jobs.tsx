import { useMemo, useState } from "react";

import { useAppData } from "../context/AppDataContext";
import type { Job, JobStatus } from "../types/job";
import JobFilters from "../components/jobs/JobFilters";
import JobHeader from "../components/jobs/JobHeader";
import JobModal from "../components/jobs/JobModal";
import JobStats from "../components/jobs/jobStats";
import JobTable from "../components/jobs/JobTable";
import ConfirmDialog from "../components/common/ConfirmDialog";
import { useToast } from "../components/common/ToastProvider";

export default function Jobs() {
  const { jobs, setJobs } = useAppData();
  const { showToast } = useToast();

  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("All statuses");
  const [department, setDepartment] = useState("All departments");

  const [modalOpen, setModalOpen] = useState(false);
  const [selectedJob, setSelectedJob] = useState<Job | null>(null);
  const [deleteJobId, setDeleteJobId] = useState<string | null>(null);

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
  const handleSave = (job: Job) => {
    setJobs((previous) => {
      const exists = previous.some((item) => item.id === job.id);

      if (exists) {
        return previous.map((item) => (item.id === job.id ? job : item));
      }

      return [job, ...previous];
    });

    setModalOpen(false);
    setSelectedJob(null);
  };

  // Edit job
  const handleEdit = (job: Job) => {
    setSelectedJob(job);
    setModalOpen(true);
  };

  // Update job status
  const handleStatusChange = (id: string, newStatus: JobStatus) => {
    setJobs((previous) =>
      previous.map((job) =>
        job.id === id ? { ...job, status: newStatus } : job,
      ),
    );
  };

  // Delete job
  const handleDelete = () => {
    if (!deleteJobId) return;

    setJobs((previous) => previous.filter((job) => job.id !== deleteJobId));
    setDeleteJobId(null);
    showToast("Job opening deleted successfully.", "success");
  };

  return (
    <div className="space-y-7">
      <JobHeader onCreate={handleCreate} />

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
        description={`${jobs.find((job) => job.id === deleteJobId)?.title ?? "This job"} will be removed from your workspace. This action cannot be undone.`}
        confirmText="Delete job"
      />
    </div>
  );
}

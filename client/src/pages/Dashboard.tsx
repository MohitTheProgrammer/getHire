import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Users,
  BriefcaseBusiness,
  CalendarDays,
  UserCheck,
  Plus,
  Clock,
  CircleCheck,
  ArrowRight,
} from "lucide-react";
import { Link } from "react-router-dom";

import { useAuth } from "../context/AuthContext";
import { getCandidates } from "../services/candidateService";
import { getJobs } from "../services/jobService";
import { getInterviews } from "../services/interviewService";

import type { Candidate } from "../types/candidate";
import type { Job } from "../types/job";
import type { Interview } from "../types/interview";

import LoadingSpinner from "../components/common/LoadingSpinner";
import ErrorState from "../components/common/ErrorState";

const pipelineStages = [
  { name: "Applied", color: "bg-blue-500" },
  { name: "Screening", color: "bg-violet-500" },
  { name: "Shortlisted", color: "bg-pink-500" },
  { name: "Interview", color: "bg-amber-500" },
  { name: "Hired", color: "bg-emerald-500" },
  { name: "Rejected", color: "bg-red-500" },
] as const;

const statStyles = [
  {
    title: "Total Candidates",
    icon: Users,
    color: "text-blue-400",
    bg: "bg-blue-500/10",
  },
  {
    title: "Active Jobs",
    icon: BriefcaseBusiness,
    color: "text-violet-400",
    bg: "bg-violet-500/10",
  },
  {
    title: "Interviews",
    icon: CalendarDays,
    color: "text-amber-400",
    bg: "bg-amber-500/10",
  },
  {
    title: "Hired Candidates",
    icon: UserCheck,
    color: "text-emerald-400",
    bg: "bg-emerald-500/10",
  },
];

function StatCard({
  title,
  value,
  icon: Icon,
  color,
  bg,
}: {
  title: string;
  value: number;
  icon: typeof Users;
  color: string;
  bg: string;
}) {
  return (
    <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-5 transition-colors duration-200 hover:border-[var(--text-muted)]">
      <div className="flex items-center justify-between">
        <p className="text-sm text-[var(--text-secondary)]">{title}</p>

        <div className={`rounded-lg p-2.5 ${bg} ${color}`}>
          <Icon size={19} />
        </div>
      </div>

      <h3 className="mt-5 text-2xl font-bold tracking-tight text-[var(--text-primary)] sm:text-3xl">
        {value.toLocaleString()}
      </h3>

      <p className="mt-2 text-xs text-[var(--text-muted)]">Current total</p>
    </div>
  );
}

function getGreeting() {
  const hour = new Date().getHours();

  if (hour < 12) return "Good morning";
  if (hour < 17) return "Good afternoon";
  return "Good evening";
}

function formatDate(date: string) {
  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) return "Date unavailable";

  return parsedDate.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export default function Dashboard() {
  const { user } = useAuth();

  const [candidates, setCandidates] = useState<Candidate[]>([]);
  const [jobs, setJobs] = useState<Job[]>([]);
  const [interviews, setInterviews] = useState<Interview[]>([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadDashboard = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const [candidateData, jobData, interviewData] = await Promise.all([
        getCandidates(),
        getJobs(),
        getInterviews(),
      ]);

      setCandidates(candidateData);
      setJobs(jobData);
      setInterviews(interviewData);
    } catch (err) {
      console.error("Dashboard loading failed:", err);
      setError("We couldn't load your recruitment data. Please try again.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadDashboard();
  }, [loadDashboard]);

  const activeJobs = useMemo(
    () => jobs.filter((job) => job.status === "Active"),
    [jobs],
  );

  const hiredCandidates = useMemo(
    () => candidates.filter((candidate) => candidate.status === "Hired"),
    [candidates],
  );

  const scheduledInterviews = useMemo(
    () => interviews.filter((interview) => interview.status === "Scheduled"),
    [interviews],
  );

  const hiringPipeline = useMemo(
    () =>
      pipelineStages.map((stage) => {
        const count = candidates.filter(
          (candidate) => candidate.status === stage.name,
        ).length;

        return {
          ...stage,
          count,
          percentage:
            candidates.length > 0 ? (count / candidates.length) * 100 : 0,
        };
      }),
    [candidates],
  );

  const recentCandidates = useMemo(
    () =>
      [...candidates]
        .sort(
          (a, b) =>
            new Date(b.appliedDate).getTime() -
            new Date(a.appliedDate).getTime(),
        )
        .slice(0, 4),
    [candidates],
  );

  const recentJobs = useMemo(
    () =>
      [...activeJobs]
        .sort(
          (a, b) =>
            new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
        )
        .slice(0, 4),
    [activeJobs],
  );

  const recentActivity = useMemo(() => {
    const candidateActivities = candidates.map((candidate) => ({
      id: `candidate-${candidate.id}`,
      title: "New candidate added",
      detail: `${candidate.name} applied for ${candidate.role}`,
      date: candidate.appliedDate,
      icon: Users,
      color: "text-blue-400 bg-blue-500/10",
    }));

    const interviewActivities = interviews.map((interview) => ({
      id: `interview-${interview.id}`,
      title:
        interview.status === "Completed"
          ? "Interview completed"
          : interview.status === "Cancelled"
            ? "Interview cancelled"
            : "Interview scheduled",
      detail: `${interview.candidateName} · ${interview.jobTitle}`,
      date: interview.date,
      icon: interview.status === "Completed" ? CircleCheck : CalendarDays,
      color:
        interview.status === "Completed"
          ? "text-emerald-400 bg-emerald-500/10"
          : "text-amber-400 bg-amber-500/10",
    }));

    return [...candidateActivities, ...interviewActivities]
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
      .slice(0, 4);
  }, [candidates, interviews]);

  if (loading) {
    return <LoadingSpinner label="Loading your dashboard..." />;
  }

  if (error) {
    return (
      <ErrorState
        title="Dashboard unavailable"
        description={error}
        onRetry={() => void loadDashboard()}
      />
    );
  }

  return (
    <div className="space-y-8">
      {/* Welcome */}
      <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="mb-2 text-sm text-[var(--text-muted)]">
            {new Date().toLocaleDateString("en-IN", {
              weekday: "long",
              day: "numeric",
              month: "long",
              year: "numeric",
            })}
          </p>

          <h1 className="text-2xl font-bold tracking-tight text-[var(--text-primary)] sm:text-3xl">
            {getGreeting()}, {user?.name?.split(" ")[0] || "there"}
            <span className="ml-2">👋</span>
          </h1>

          <p className="mt-2 text-sm text-[var(--text-secondary)]">
            Here's what's happening with your recruitment today.
          </p>
        </div>

        <Link
          to="/jobs"
          className="flex w-fit items-center gap-2 rounded-lg bg-violet-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-violet-500"
        >
          <Plus size={17} />
          Create new job
        </Link>
      </section>

      {/* Statistics */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {statStyles.map((item, index) => {
          const values = [
            candidates.length,
            activeJobs.length,
            scheduledInterviews.length,
            hiredCandidates.length,
          ];

          return <StatCard key={item.title} {...item} value={values[index]} />;
        })}
      </section>

      {/* Hiring overview and recent activity */}
      <section className="grid grid-cols-1 gap-5 xl:grid-cols-3">
        <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-5 xl:col-span-2">
          <div>
            <h2 className="font-semibold text-[var(--text-primary)]">
              Hiring overview
            </h2>
            <p className="mt-1 text-xs text-[var(--text-muted)]">
              Candidate distribution across recruitment stages
            </p>
          </div>

          <div className="mt-8 space-y-6">
            {hiringPipeline.map((stage) => (
              <div key={stage.name}>
                <div className="mb-2 flex items-center justify-between text-sm">
                  <span className="text-[var(--text-secondary)]">
                    {stage.name}
                  </span>
                  <span className="text-[var(--text-muted)]">
                    {stage.count}
                  </span>
                </div>

                <div className="h-2 overflow-hidden rounded-full bg-[var(--surface-hover)]">
                  <div
                    className={`h-full rounded-full ${stage.color} transition-all`}
                    style={{ width: `${stage.percentage}%` }}
                  />
                </div>
              </div>
            ))}

            {candidates.length === 0 && (
              <p className="py-5 text-center text-sm text-[var(--text-muted)]">
                Add candidates to see your hiring pipeline.
              </p>
            )}
          </div>
        </div>

        <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-5">
          <div>
            <h2 className="font-semibold text-[var(--text-primary)]">
              Recent activity
            </h2>
            <p className="mt-1 text-xs text-[var(--text-muted)]">
              Latest candidate and interview records
            </p>
          </div>

          <div className="mt-6 space-y-6">
            {recentActivity.map((activity) => {
              const Icon = activity.icon;

              return (
                <div key={activity.id} className="flex gap-3">
                  <div
                    className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${activity.color}`}
                  >
                    <Icon size={17} />
                  </div>

                  <div className="min-w-0">
                    <p className="text-sm font-medium text-[var(--text-primary)]">
                      {activity.title}
                    </p>
                    <p className="mt-1 text-xs leading-relaxed text-[var(--text-muted)]">
                      {activity.detail}
                    </p>
                    <p className="mt-2 flex items-center gap-1 text-[11px] text-[var(--text-muted)]">
                      <Clock size={12} />
                      {formatDate(activity.date)}
                    </p>
                  </div>
                </div>
              );
            })}

            {recentActivity.length === 0 && (
              <p className="py-5 text-center text-sm text-[var(--text-muted)]">
                No recruitment activity yet.
              </p>
            )}
          </div>
        </div>
      </section>

      {/* Recent candidates and active jobs */}
      <section className="grid grid-cols-1 gap-5 xl:grid-cols-2">
        {/* Recent candidates */}
        <div className="overflow-hidden rounded-xl border border-[var(--border)] bg-[var(--surface)]">
          <div className="flex items-center justify-between border-b border-[var(--border)] p-5">
            <div>
              <h2 className="font-semibold text-[var(--text-primary)]">
                Recent candidates
              </h2>
              <p className="mt-1 text-xs text-[var(--text-muted)]">
                Latest applications
              </p>
            </div>

            <Link
              to="/candidates"
              className="flex items-center gap-1 text-xs font-medium text-violet-500 transition hover:text-violet-400"
            >
              View all <ArrowRight size={14} />
            </Link>
          </div>

          <div className="divide-y divide-[var(--border)]">
            {recentCandidates.map((candidate) => (
              <div
                key={candidate.id}
                className="flex items-center justify-between gap-3 p-4 transition hover:bg-[var(--surface-hover)]"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-violet-500/15 text-xs font-semibold text-violet-500">
                    {candidate.avatar}
                  </div>

                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-[var(--text-primary)]">
                      {candidate.name}
                    </p>
                    <p className="truncate text-xs text-[var(--text-muted)]">
                      {candidate.role}
                    </p>
                  </div>
                </div>

                <span className="shrink-0 rounded-full border border-[var(--border)] px-2.5 py-1 text-[10px] text-[var(--text-secondary)]">
                  {candidate.status}
                </span>
              </div>
            ))}

            {recentCandidates.length === 0 && (
              <p className="p-6 text-center text-sm text-[var(--text-muted)]">
                No candidates added yet.
              </p>
            )}
          </div>
        </div>

        {/* Active jobs */}
        <div className="overflow-hidden rounded-xl border border-[var(--border)] bg-[var(--surface)]">
          <div className="flex items-center justify-between border-b border-[var(--border)] p-5">
            <div>
              <h2 className="font-semibold text-[var(--text-primary)]">
                Active job openings
              </h2>
              <p className="mt-1 text-xs text-[var(--text-muted)]">
                Your current opportunities
              </p>
            </div>

            <Link
              to="/jobs"
              className="flex items-center gap-1 text-xs font-medium text-violet-500 transition hover:text-violet-400"
            >
              View all <ArrowRight size={14} />
            </Link>
          </div>

          <div className="divide-y divide-[var(--border)]">
            {recentJobs.map((job) => (
              <div
                key={job.id}
                className="flex items-center justify-between gap-3 p-5 transition hover:bg-[var(--surface-hover)]"
              >
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium text-[var(--text-primary)]">
                    {job.title}
                  </p>
                  <p className="mt-2 text-xs text-[var(--text-muted)]">
                    {job.department} · {job.employmentType}
                  </p>
                </div>

                <div className="shrink-0 text-right">
                  <p className="text-lg font-semibold text-[var(--text-primary)]">
                    {job.applicants}
                  </p>
                  <p className="text-[10px] text-[var(--text-muted)]">
                    Applicants
                  </p>
                </div>
              </div>
            ))}

            {recentJobs.length === 0 && (
              <p className="p-6 text-center text-sm text-[var(--text-muted)]">
                No active job openings yet.
              </p>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}

import { useCallback, useEffect, useMemo, useState } from "react";
import { Download, TrendingUp } from "lucide-react";

import { getCandidates } from "../services/candidateService";
import { getJobs } from "../services/jobService";
import { getInterviews } from "../services/interviewService";

import type { Candidate } from "../types/candidate";
import type { Job } from "../types/job";
import type { Interview } from "../types/interview";

import AnalyticsStats from "../components/analytics/AnalyticsStats";
import HiringFunnel from "../components/analytics/HiringFunnel";
import JobPerformance from "../components/analytics/JobPerformance";
import InterviewInsights from "../components/analytics/InterviewInsights";

import LoadingSpinner from "../components/common/LoadingSpinner";
import ErrorState from "../components/common/ErrorState";

const Analytics = () => {
  const [candidates, setCandidates] = useState<Candidate[]>([]);
  const [jobs, setJobs] = useState<Job[]>([]);
  const [interviews, setInterviews] = useState<Interview[]>([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchAnalyticsData = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const [candidateData, jobData, interviewData] = await Promise.all([
        getCandidates(),
        getJobs(),
        getInterviews(),
      ]);

      setCandidates(candidateData);
      setJobs(jobData);
      setInterviews(interviewData);
    } catch (err) {
      console.error("Analytics fetch error:", err);

      setError(
        err instanceof Error ? err.message : "Unable to load analytics data.",
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchAnalyticsData();
  }, [fetchAnalyticsData]);

  const analytics = useMemo(() => {
    const activeJobs = jobs.filter((job) => job.status === "Active");

    const hiredCandidates = candidates.filter(
      (candidate) => candidate.status === "Hired",
    );

    const scheduledInterviews = interviews.filter(
      (interview) => interview.status === "Scheduled",
    );

    const funnelStages = [
      "Applied",
      "Screening",
      "Shortlisted",
      "Interview",
      "Hired",
      "Rejected",
    ];

    const hiringFunnel = funnelStages.map((stage) => ({
      stage,
      candidates: candidates.filter((candidate) => candidate.status === stage)
        .length,
    }));

    const jobPerformance = jobs.map((job) => {
      const jobCandidates = candidates.filter(
        (candidate) => candidate.jobId === job.id,
      );

      return {
        job: job.title.length > 17 ? `${job.title.slice(0, 17)}...` : job.title,
        applicants: jobCandidates.length,
        hired: jobCandidates.filter((candidate) => candidate.status === "Hired")
          .length,
      };
    });

    const interviewStatuses = ["Scheduled", "Completed", "Cancelled"];

    const interviewInsights = interviewStatuses.map((status) => ({
      name: status,
      value: interviews.filter((interview) => interview.status === status)
        .length,
    }));

    const ratedInterviews = interviews.filter(
      (interview) =>
        interview.rating !== null && interview.status === "Completed",
    );

    const averageRating =
      ratedInterviews.length > 0
        ? ratedInterviews.reduce(
            (total, interview) => total + (interview.rating ?? 0),
            0,
          ) / ratedInterviews.length
        : null;

    const pipelineCandidates = candidates.filter(
      (candidate) =>
        candidate.status !== "Hired" && candidate.status !== "Rejected",
    );

    const completedInterviews = interviews.filter(
      (interview) => interview.status === "Completed",
    );

    const rejectedCandidates = candidates.filter(
      (candidate) => candidate.status === "Rejected",
    );

    return {
      activeJobs,
      hiredCandidates,
      scheduledInterviews,
      hiringFunnel,
      jobPerformance,
      interviewInsights,
      averageRating,
      pipelineCandidates,
      completedInterviews,
      rejectedCandidates,
    };
  }, [candidates, jobs, interviews]);

  const exportReport = () => {
    const report = [
      ["Metric", "Value"],
      ["Total Candidates", candidates.length],
      ["Active Jobs", analytics.activeJobs.length],
      ["Successful Hires", analytics.hiredCandidates.length],
      ["Scheduled Interviews", analytics.scheduledInterviews.length],
      ["Completed Interviews", analytics.completedInterviews.length],
      ["Rejected Candidates", analytics.rejectedCandidates.length],
      ["Candidates in Pipeline", analytics.pipelineCandidates.length],
      [
        "Average Interview Rating",
        analytics.averageRating === null
          ? "N/A"
          : analytics.averageRating.toFixed(1),
      ],
    ];

    const csv = report
      .map((row) =>
        row.map((value) => `"${String(value).replace(/"/g, '""')}"`).join(","),
      )
      .join("\n");

    const blob = new Blob([csv], {
      type: "text/csv;charset=utf-8;",
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = "gethire-analytics-report.csv";
    link.click();

    URL.revokeObjectURL(url);
  };

  if (loading) {
    return <LoadingSpinner label="Loading analytics..." />;
  }

  if (error) {
    return (
      <ErrorState
        title="Unable to load analytics"
        description={error}
        onRetry={fetchAnalyticsData}
      />
    );
  }

  return (
    <div className="space-y-6 pb-10">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-semibold text-white">
              Analytics & Reports
            </h1>

            <span className="rounded-full border border-violet-500/20 bg-violet-500/10 px-2.5 py-1 text-xs text-violet-400">
              Live overview
            </span>
          </div>

          <p className="mt-2 text-sm text-zinc-500">
            Understand your hiring performance and recruitment pipeline.
          </p>
        </div>

        <button
          type="button"
          onClick={exportReport}
          className="flex items-center justify-center gap-2 rounded-xl border border-zinc-700 bg-zinc-900 px-4 py-2.5 text-sm font-medium text-white transition hover:border-violet-500 hover:bg-zinc-800"
        >
          <Download size={16} />
          Export report
        </button>
      </div>

      {/* Overview statistics */}
      <AnalyticsStats
        totalCandidates={candidates.length}
        activeJobs={analytics.activeJobs.length}
        hires={analytics.hiredCandidates.length}
        scheduledInterviews={analytics.scheduledInterviews.length}
      />

      {/* Hiring funnel */}
      <HiringFunnel data={analytics.hiringFunnel} />

      {/* Job and interview analytics */}
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
        <JobPerformance data={analytics.jobPerformance} />

        <InterviewInsights
          data={analytics.interviewInsights}
          averageRating={analytics.averageRating}
        />
      </div>

      {/* Hiring summary */}
      <section className="rounded-2xl border border-zinc-800 bg-[#111114] p-5">
        <div className="flex items-center gap-2">
          <TrendingUp size={18} className="text-violet-400" />
          <h2 className="text-lg font-semibold text-white">Hiring Summary</h2>
        </div>

        <p className="mt-2 text-sm text-zinc-500">
          Current hiring activity based on your candidate records.
        </p>

        <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="rounded-xl bg-zinc-900/80 p-4">
            <p className="text-sm text-zinc-500">Candidates in pipeline</p>
            <p className="mt-2 text-2xl font-semibold text-white">
              {analytics.pipelineCandidates.length}
            </p>
          </div>

          <div className="rounded-xl bg-zinc-900/80 p-4">
            <p className="text-sm text-zinc-500">Completed interviews</p>
            <p className="mt-2 text-2xl font-semibold text-white">
              {analytics.completedInterviews.length}
            </p>
          </div>

          <div className="rounded-xl bg-zinc-900/80 p-4">
            <p className="text-sm text-zinc-500">Rejected candidates</p>
            <p className="mt-2 text-2xl font-semibold text-white">
              {analytics.rejectedCandidates.length}
            </p>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Analytics;

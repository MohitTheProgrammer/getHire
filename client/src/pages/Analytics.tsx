import { useMemo } from "react";
import { Download, TrendingUp } from "lucide-react";

import { useAppData } from "../context/AppDataContext";

import AnalyticsStats from "../components/analytics/AnalyticsStats";
import HiringFunnel from "../components/analytics/HiringFunnel";
import JobPerformance from "../components/analytics/JobPerformance";
import InterviewInsights from "../components/analytics/InterviewInsights";

const Analytics = () => {
  const { candidates, jobs, interviews } = useAppData();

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

    return {
      activeJobs,
      hiredCandidates,
      scheduledInterviews,
      hiringFunnel,
      jobPerformance,
      interviewInsights,
      averageRating,
    };
  }, [candidates, jobs, interviews]);

  const exportReport = () => {
    const report = [
      ["Metric", "Value"],
      ["Total Candidates", candidates.length],
      ["Active Jobs", analytics.activeJobs.length],
      ["Successful Hires", analytics.hiredCandidates.length],
      ["Scheduled Interviews", analytics.scheduledInterviews.length],
      ["Average Interview Rating", analytics.averageRating ?? "N/A"],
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
          onClick={exportReport}
          className="flex items-center justify-center gap-2 rounded-xl border border-zinc-700 bg-zinc-900 px-4 py-2.5 text-sm font-medium text-white transition hover:border-violet-500 hover:bg-zinc-800"
        >
          <Download size={16} />
          Export report
        </button>
      </div>

      {/* Overview stats */}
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
              {
                candidates.filter(
                  (candidate) =>
                    candidate.status !== "Hired" &&
                    candidate.status !== "Rejected",
                ).length
              }
            </p>
          </div>

          <div className="rounded-xl bg-zinc-900/80 p-4">
            <p className="text-sm text-zinc-500">Completed interviews</p>
            <p className="mt-2 text-2xl font-semibold text-white">
              {
                interviews.filter(
                  (interview) => interview.status === "Completed",
                ).length
              }
            </p>
          </div>

          <div className="rounded-xl bg-zinc-900/80 p-4">
            <p className="text-sm text-zinc-500">Rejected candidates</p>
            <p className="mt-2 text-2xl font-semibold text-white">
              {
                candidates.filter(
                  (candidate) => candidate.status === "Rejected",
                ).length
              }
            </p>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Analytics;

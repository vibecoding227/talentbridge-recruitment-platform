import type { ApplicationStage } from "@/lib/applications/schemas";

type Job = { id: string; title: string; status: string };
type Application = {
  job_id: string;
  current_stage: ApplicationStage;
  submitted_at: string;
};

export function computeEmployerAnalytics(
  jobs: Job[],
  applications: Application[],
) {
  const stages = applications.reduce<Record<string, number>>(
    (counts, application) => {
      counts[application.current_stage] =
        (counts[application.current_stage] ?? 0) + 1;
      return counts;
    },
    {},
  );
  const perJob = jobs
    .map((job) => ({
      id: job.id,
      title: job.title,
      count: applications.filter((application) => application.job_id === job.id)
        .length,
    }))
    .sort((a, b) => b.count - a.count);
  const progressed = applications.filter((application) =>
    ["shortlisted", "interview", "offer", "hired"].includes(
      application.current_stage,
    ),
  ).length;
  return {
    totalJobs: jobs.length,
    activeJobs: jobs.filter((job) => job.status === "published").length,
    totalApplications: applications.length,
    progressedRate: applications.length
      ? Math.round((progressed / applications.length) * 100)
      : 0,
    hires: stages.hired ?? 0,
    stages,
    perJob,
  };
}

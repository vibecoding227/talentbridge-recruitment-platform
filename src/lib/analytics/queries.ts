import { computeEmployerAnalytics } from "@/lib/analytics/employer";
import type { ApplicationStage } from "@/lib/applications/schemas";
import { getEmployerCompany } from "@/lib/employer/queries";

export async function getEmployerAnalytics() {
  const { company, supabase } = await getEmployerCompany();
  if (!company)
    return { company: null, analytics: computeEmployerAnalytics([], []) };
  const { data: jobs } = await supabase
    .from("jobs")
    .select("id, title, status")
    .eq("company_id", company.id);
  const jobRows = (jobs ?? []) as Array<{
    id: string;
    title: string;
    status: string;
  }>;
  const jobIds = jobRows.map((job) => job.id);
  const { data: applications } = jobIds.length
    ? await supabase
        .from("applications")
        .select("job_id, current_stage, submitted_at")
        .in("job_id", jobIds)
    : { data: [] };
  return {
    company,
    analytics: computeEmployerAnalytics(
      jobRows,
      (applications ?? []) as Array<{
        job_id: string;
        current_stage: ApplicationStage;
        submitted_at: string;
      }>,
    ),
  };
}

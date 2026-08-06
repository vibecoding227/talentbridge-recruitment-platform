import { JobCard } from "@/components/jobs/job-card";
import { PageHeading } from "@/components/layout/page-heading";
import { requireRole } from "@/lib/auth/dal";
import type { JobListItem } from "@/lib/jobs/queries";
import { createClient } from "@/lib/supabase/server";

export const metadata = { title: "Saved jobs" };

export default async function SavedJobsPage() {
  const profile = await requireRole("candidate");
  const supabase = await createClient();
  const { data } = await supabase
    .from("saved_jobs")
    .select(
      "job:jobs(id, slug, title, summary, city, country_code, work_mode, employment_type, experience_level, industry, salary_min, salary_max, salary_currency, salary_visible, published_at, company:companies(id, name, slug))",
    )
    .eq("candidate_id", profile.userId)
    .order("created_at", { ascending: false });
  const jobs: JobListItem[] = (data ?? []).flatMap((row) => {
    const job = row.job as unknown as Record<string, unknown> | null;
    if (!job) return [];
    const company = job.company as Record<string, unknown>;
    return [
      {
        id: job.id as string,
        slug: job.slug as string,
        title: job.title as string,
        summary: job.summary as string,
        city: job.city as string | null,
        countryCode: job.country_code as string | null,
        workMode: job.work_mode as JobListItem["workMode"],
        employmentType: job.employment_type as string,
        experienceLevel: job.experience_level as string,
        industry: job.industry as string,
        salaryMin: job.salary_min as number | null,
        salaryMax: job.salary_max as number | null,
        salaryCurrency: job.salary_currency as string | null,
        salaryVisible: Boolean(job.salary_visible),
        publishedAt: job.published_at as string,
        companyId: company.id as string,
        companyName: company.name as string,
        companySlug: company.slug as string,
      },
    ];
  });
  return (
    <>
      <PageHeading
        eyebrow="Shortlist"
        title="Saved opportunities"
        description="Keep promising roles close while you compare the details."
      />
      <div className="space-y-4">
        {jobs.length ? (
          jobs.map((job) => <JobCard job={job} key={job.id} saved showSave />)
        ) : (
          <div className="rounded-[12px] border border-dashed border-stone-300 bg-[#fffdf9] p-10 text-center">
            <h2 className="font-semibold">No saved jobs yet</h2>
            <p className="mt-2 text-sm text-stone-600">
              Save roles from the public job search to build your shortlist.
            </p>
          </div>
        )}
      </div>
    </>
  );
}

import { BarChart3, BriefcaseBusiness, Target, UsersRound } from "lucide-react";
import Link from "next/link";

import { PageHeading } from "@/components/layout/page-heading";
import { buttonVariants } from "@/components/ui/button";
import { getEmployerAnalytics } from "@/lib/analytics/queries";
import { cn } from "@/lib/utils";

export default async function EmployerAnalyticsPage() {
  const { company, analytics } = await getEmployerAnalytics();
  if (!company)
    return (
      <>
        <PageHeading
          eyebrow="Hiring analytics"
          title="Create your company first"
          description="Analytics are isolated to the owner’s company data."
        />
        <Link className={cn(buttonVariants())} href="/employer/onboarding">
          Create company
        </Link>
      </>
    );
  const metrics = [
    [BriefcaseBusiness, "Active jobs", analytics.activeJobs],
    [UsersRound, "Applications", analytics.totalApplications],
    [Target, "Progressed", `${analytics.progressedRate}%`],
    [BarChart3, "Hires", analytics.hires],
  ] as const;
  return (
    <>
      <PageHeading
        eyebrow={company.name}
        title="Hiring analytics"
        description="A focused operational view of the owner’s jobs and application pipeline."
      />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {metrics.map(([Icon, label, value]) => (
          <article
            className="rounded-[12px] border border-stone-200 bg-white p-5"
            key={label}
          >
            <Icon className="size-5 text-teal-800" />
            <p className="mt-4 text-sm text-stone-500">{label}</p>
            <p className="mt-1 text-3xl font-semibold">{value}</p>
          </article>
        ))}
      </div>
      <div className="mt-7 grid gap-6 lg:grid-cols-2">
        <section className="rounded-[12px] border border-stone-200 bg-white p-6">
          <h2 className="text-lg font-semibold">Pipeline distribution</h2>
          <div className="mt-5 space-y-3">
            {Object.entries(analytics.stages).length ? (
              Object.entries(analytics.stages).map(([stage, count]) => (
                <div
                  className="flex items-center justify-between border-b border-stone-100 pb-3 text-sm"
                  key={stage}
                >
                  <span className="capitalize">{stage}</span>
                  <strong>{count}</strong>
                </div>
              ))
            ) : (
              <p className="text-sm text-stone-500">No applications yet.</p>
            )}
          </div>
        </section>
        <section className="rounded-[12px] border border-stone-200 bg-white p-6">
          <h2 className="text-lg font-semibold">Applications by job</h2>
          <div className="mt-5 space-y-3">
            {analytics.perJob.length ? (
              analytics.perJob.map((job) => (
                <Link
                  className="flex items-center justify-between border-b border-stone-100 pb-3 text-sm hover:text-teal-900"
                  href={`/employer/jobs/${job.id}/applicants`}
                  key={job.id}
                >
                  <span>{job.title}</span>
                  <strong>{job.count}</strong>
                </Link>
              ))
            ) : (
              <p className="text-sm text-stone-500">
                Create a job to begin measuring interest.
              </p>
            )}
          </div>
        </section>
      </div>
      <p className="mt-6 text-xs text-stone-500">
        Analytics are descriptive only. They do not rank candidates or automate
        hiring decisions.
      </p>
    </>
  );
}

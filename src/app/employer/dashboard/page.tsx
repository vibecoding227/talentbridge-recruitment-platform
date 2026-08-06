import Link from "next/link";

import { PageHeading } from "@/components/layout/page-heading";
import { buttonVariants } from "@/components/ui/button";
import { getEmployerJobs } from "@/lib/employer/queries";
import { cn } from "@/lib/utils";

export default async function EmployerDashboardPage() {
  const { company, jobs } = await getEmployerJobs();
  const published = jobs.filter((job) => job.status === "published").length;
  const pending = jobs.filter(
    (job) =>
      job.moderation_status === "pending_review" && job.status === "published",
  ).length;
  return (
    <>
      <PageHeading
        eyebrow="Employer workspace"
        title={
          company
            ? `Welcome back to ${company.name}`
            : "Build a thoughtful hiring process"
        }
        description="Create focused opportunities and manage their public lifecycle from one owner-led workspace."
      />
      {!company ? (
        <div className="rounded-[12px] border border-teal-200 bg-teal-50 p-6">
          <h2 className="font-semibold text-teal-950">
            Start with your company profile
          </h2>
          <p className="mt-2 text-sm text-teal-900">
            A company is required before jobs can be created.
          </p>
          <Link
            className={cn(buttonVariants(), "mt-5")}
            href="/employer/onboarding"
          >
            Create company
          </Link>
        </div>
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-3">
            {[
              ["Total jobs", jobs.length],
              ["Published", published],
              ["Pending review", pending],
            ].map(([label, value]) => (
              <article
                className="rounded-[12px] border border-stone-200 bg-white p-5"
                key={label}
              >
                <p className="text-sm text-stone-500">{label}</p>
                <p className="mt-2 text-3xl font-semibold">{value}</p>
              </article>
            ))}
          </div>
          <div className="mt-6 flex gap-3">
            <Link className={cn(buttonVariants())} href="/employer/jobs/new">
              Create a job
            </Link>
            <Link
              className={cn(buttonVariants({ variant: "secondary" }))}
              href="/employer/jobs"
            >
              Manage jobs
            </Link>
          </div>
        </>
      )}
    </>
  );
}

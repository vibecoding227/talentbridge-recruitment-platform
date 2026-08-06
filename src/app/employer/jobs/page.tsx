import { FilePlus2, Pencil } from "lucide-react";
import Link from "next/link";

import { JobStatusButton } from "@/components/employer/job-status-button";
import { PageHeading } from "@/components/layout/page-heading";
import { buttonVariants } from "@/components/ui/button";
import { getEmployerJobs } from "@/lib/employer/queries";
import { cn } from "@/lib/utils";

export default async function EmployerJobsPage() {
  const { company, jobs } = await getEmployerJobs();
  if (!company)
    return (
      <>
        <PageHeading
          eyebrow="Job management"
          title="Create your company first"
          description="A verified owner relationship is required before a job can be created."
        />
        <Link className={cn(buttonVariants())} href="/employer/onboarding">
          Create company
        </Link>
      </>
    );
  return (
    <>
      <div className="flex flex-wrap items-start justify-between gap-4">
        <PageHeading
          eyebrow="Job management"
          title="Opportunities"
          description="Draft, submit, pause and close roles without exposing pending content publicly."
        />
        <Link className={cn(buttonVariants())} href="/employer/jobs/new">
          <FilePlus2 className="size-4" /> New job
        </Link>
      </div>
      {jobs.length ? (
        <div className="space-y-3">
          {jobs.map((job) => (
            <article
              className="rounded-[12px] border border-stone-200 bg-white p-5"
              key={job.id}
            >
              <div className="flex flex-wrap items-start justify-between gap-5">
                <div>
                  <h2 className="font-semibold">{job.title}</h2>
                  <div className="mt-2 flex flex-wrap gap-2 text-xs">
                    <span className="rounded-full bg-stone-100 px-2.5 py-1 capitalize">
                      {String(job.status)}
                    </span>
                    <span
                      className={
                        job.moderation_status === "approved"
                          ? "rounded-full bg-teal-50 px-2.5 py-1 text-teal-800"
                          : "rounded-full bg-amber-50 px-2.5 py-1 text-amber-800"
                      }
                    >
                      {String(job.moderation_status).replaceAll("_", " ")}
                    </span>
                  </div>
                </div>
                <div className="flex flex-wrap gap-2">
                  <Link
                    className={cn(
                      buttonVariants({ variant: "secondary", size: "sm" }),
                    )}
                    href={`/employer/jobs/${job.id}/edit`}
                  >
                    <Pencil className="size-3.5" /> Edit
                  </Link>
                  <Link
                    className={cn(
                      buttonVariants({ variant: "secondary", size: "sm" }),
                    )}
                    href={`/employer/jobs/${job.id}/applicants`}
                  >
                    Applicants
                  </Link>
                  {job.status === "draft" || job.status === "paused" ? (
                    <JobStatusButton
                      jobId={job.id as string}
                      label="Submit for review"
                      status="published"
                      variant="primary"
                    />
                  ) : null}
                  {job.status === "published" ? (
                    <JobStatusButton
                      jobId={job.id as string}
                      label="Pause"
                      status="paused"
                    />
                  ) : null}
                  {job.status !== "closed" ? (
                    <JobStatusButton
                      jobId={job.id as string}
                      label="Close"
                      status="closed"
                      variant="danger"
                    />
                  ) : null}
                </div>
              </div>
            </article>
          ))}
        </div>
      ) : (
        <div className="rounded-[12px] border border-dashed border-stone-300 p-10 text-center">
          <h2 className="font-semibold">No jobs yet</h2>
          <p className="mt-2 text-sm text-stone-600">
            Create a focused draft, then submit it for review.
          </p>
        </div>
      )}
    </>
  );
}

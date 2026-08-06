import { ReadOnlyNotice } from "@/components/admin/read-only-notice";
import { PageHeading } from "@/components/layout/page-heading";
import { getAdminPendingJobs } from "@/lib/admin/queries";

export default async function AdminJobsPage() {
  const jobs = await getAdminPendingJobs();
  return (
    <>
      <PageHeading
        eyebrow="Review queue"
        title="Pending jobs"
        description="Jobs submitted for publication appear here but cannot be approved or rejected in this release."
      />
      <ReadOnlyNotice />
      <div className="space-y-3">
        {jobs.length ? (
          jobs.map((job) => {
            const company = job.company as unknown as { name: string };
            return (
              <article
                className="rounded-[12px] border border-stone-200 bg-white p-5"
                key={job.id as string}
              >
                <h2 className="font-semibold">{job.title as string}</h2>
                <p className="mt-1 text-sm text-stone-500">
                  {company.name} · {String(job.status)} · Submitted{" "}
                  {new Date(job.created_at as string).toLocaleDateString(
                    "en-GB",
                  )}
                </p>
                <span className="mt-3 inline-block rounded-full bg-amber-50 px-2.5 py-1 text-xs font-semibold text-amber-800">
                  Pending review
                </span>
              </article>
            );
          })
        ) : (
          <p className="rounded-[12px] border border-dashed border-stone-300 p-8 text-center text-sm text-stone-600">
            No pending jobs.
          </p>
        )}
      </div>
    </>
  );
}

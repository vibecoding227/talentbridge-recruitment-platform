import { ArrowRight } from "lucide-react";
import Link from "next/link";

import { PageHeading } from "@/components/layout/page-heading";
import { Select } from "@/components/ui/select";
import { getEmployerApplicants } from "@/lib/applications/queries";
import { applicationStages } from "@/lib/applications/schemas";

export default async function EmployerApplicantsPage({
  params,
  searchParams,
}: {
  params: Promise<{ jobId: string }>;
  searchParams: Promise<{ stage?: string }>;
}) {
  const [{ jobId }, query] = await Promise.all([params, searchParams]);
  const stage = applicationStages.includes(
    query.stage as (typeof applicationStages)[number],
  )
    ? (query.stage as (typeof applicationStages)[number])
    : undefined;
  const { job, applications } = await getEmployerApplicants(jobId, stage);
  return (
    <>
      <PageHeading
        eyebrow="Applicant pipeline"
        title={job.title as string}
        description="Review submitted snapshots and move candidates through permitted stages."
      />
      <form className="mb-6 max-w-xs">
        <label className="mb-2 block text-sm font-semibold" htmlFor="stage">
          Filter by stage
        </label>
        <Select defaultValue={stage ?? ""} id="stage" name="stage">
          <option value="">All stages</option>
          {applicationStages.map((item) => (
            <option key={item} value={item}>
              {item.replaceAll("_", " ")}
            </option>
          ))}
        </Select>
        <button
          className="mt-2 text-sm font-semibold text-blue-700"
          type="submit"
        >
          Apply filter
        </button>
      </form>
      {applications.length ? (
        <div className="space-y-3">
          {applications.map((application) => {
            const snapshot = application.shared_profile_snapshot as {
              identity?: { full_name?: string };
              professional?: { headline?: string };
            };
            return (
              <Link
                className="flex items-center justify-between rounded-[12px] border border-stone-200 bg-white p-5 hover:border-teal-700"
                href={`/employer/applications/${application.id}`}
                key={application.id as string}
              >
                <div>
                  <h2 className="font-semibold">
                    {snapshot.identity?.full_name ?? "Candidate"}
                  </h2>
                  <p className="mt-1 text-sm text-stone-500">
                    {snapshot.professional?.headline ?? "Professional profile"}
                  </p>
                  <span className="mt-3 inline-block rounded-full bg-stone-100 px-2.5 py-1 text-xs font-semibold capitalize">
                    {String(application.current_stage)}
                  </span>
                </div>
                <ArrowRight className="size-5 text-stone-400" />
              </Link>
            );
          })}
        </div>
      ) : (
        <div className="rounded-[12px] border border-dashed border-stone-300 p-10 text-center">
          <h2 className="font-semibold">No applicants in this view</h2>
          <p className="mt-2 text-sm text-stone-600">
            New applications appear here after final candidate confirmation.
          </p>
        </div>
      )}
    </>
  );
}

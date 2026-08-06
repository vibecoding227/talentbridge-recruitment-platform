import { ArrowRight, BriefcaseBusiness } from "lucide-react";
import Link from "next/link";

import { PageHeading } from "@/components/layout/page-heading";
import { buttonVariants } from "@/components/ui/button";
import { getCandidateApplications } from "@/lib/applications/queries";
import { cn } from "@/lib/utils";

export default async function CandidateApplicationsPage() {
  const applications = await getCandidateApplications();
  return (
    <>
      <PageHeading
        eyebrow="Your progress"
        title="Applications"
        description="Track every submitted application and its immutable status history."
      />
      {applications.length ? (
        <div className="space-y-3">
          {applications.map((application) => {
            const job = application.job as unknown as {
              title: string;
              slug: string;
              company: { name: string };
            };
            return (
              <Link
                className="flex items-center justify-between gap-4 rounded-[12px] border border-stone-200 bg-white p-5 hover:border-teal-700"
                href={`/candidate/applications/${application.id}`}
                key={application.id as string}
              >
                <div className="flex items-start gap-4">
                  <div className="grid size-10 place-items-center rounded-[10px] bg-teal-50">
                    <BriefcaseBusiness className="size-5 text-teal-800" />
                  </div>
                  <div>
                    <h2 className="font-semibold">{job.title}</h2>
                    <p className="mt-1 text-sm text-stone-500">
                      {job.company.name} · Submitted{" "}
                      {new Date(
                        application.submitted_at as string,
                      ).toLocaleDateString("en-GB")}
                    </p>
                    <span className="mt-3 inline-block rounded-full bg-stone-100 px-2.5 py-1 text-xs font-semibold capitalize">
                      {String(application.current_stage)}
                    </span>
                  </div>
                </div>
                <ArrowRight className="size-5 text-stone-400" />
              </Link>
            );
          })}
        </div>
      ) : (
        <div className="rounded-[12px] border border-dashed border-stone-300 p-10 text-center">
          <h2 className="font-semibold">No applications yet</h2>
          <p className="mt-2 text-sm text-stone-600">
            Explore approved roles and review your information before
            submitting.
          </p>
          <Link className={cn(buttonVariants(), "mt-5")} href="/jobs">
            Find jobs
          </Link>
        </div>
      )}
    </>
  );
}

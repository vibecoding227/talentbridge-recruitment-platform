import { Clock3, FileText } from "lucide-react";
import Link from "next/link";

import { WithdrawButton } from "@/components/applications/withdraw-button";
import { PageHeading } from "@/components/layout/page-heading";
import { buttonVariants } from "@/components/ui/button";
import { getCandidateApplication } from "@/lib/applications/queries";
import { cn } from "@/lib/utils";

export default async function CandidateApplicationPage({
  params,
}: {
  params: Promise<{ applicationId: string }>;
}) {
  const { applicationId } = await params;
  const application = await getCandidateApplication(applicationId);
  const job = application.job as unknown as {
    title: string;
    slug: string;
    company: { name: string };
  };
  const document = application.document as unknown as { original_name: string };
  const conversation = application.conversation as unknown as {
    id: string;
  } | null;
  const history = [
    ...((application.application_status_history as Array<
      Record<string, unknown>
    >) ?? []),
  ].sort((a, b) => String(a.created_at).localeCompare(String(b.created_at)));
  const canWithdraw = !["hired", "rejected", "withdrawn"].includes(
    application.current_stage as string,
  );
  return (
    <>
      <div className="flex flex-wrap items-start justify-between gap-4">
        <PageHeading
          eyebrow={job.company.name}
          title={job.title}
          description={`Submitted ${new Date(application.submitted_at as string).toLocaleDateString("en-GB")} · Current stage: ${String(application.current_stage)}`}
        />
        <div className="flex gap-2">
          <Link
            className={cn(buttonVariants({ variant: "secondary" }))}
            href={`/candidate/applications/${applicationId}/match`}
          >
            Match analysis
          </Link>
          <Link
            className={cn(buttonVariants({ variant: "secondary" }))}
            href={`/jobs/${job.slug}`}
          >
            View job
          </Link>
          {conversation ? (
            <Link
              className={cn(buttonVariants())}
              href={`/candidate/messages/${conversation.id}`}
            >
              Message employer
            </Link>
          ) : null}
        </div>
      </div>
      <div className="grid gap-6 lg:grid-cols-[1fr_340px]">
        <section className="rounded-[12px] border border-stone-200 bg-white p-6">
          <h2 className="text-lg font-semibold">Status history</h2>
          <ol className="mt-6 space-y-0">
            {history.map((item, index) => (
              <li
                className="relative flex gap-4 pb-7 last:pb-0"
                key={String(item.id)}
              >
                {index < history.length - 1 ? (
                  <span className="absolute top-6 left-[11px] h-[calc(100%-12px)] w-px bg-stone-200" />
                ) : null}
                <span className="z-10 mt-1 grid size-6 shrink-0 place-items-center rounded-full bg-teal-100">
                  <Clock3 className="size-3.5 text-teal-800" />
                </span>
                <div>
                  <p className="font-semibold capitalize">
                    {String(item.to_stage)}
                  </p>
                  <p className="mt-1 text-sm text-stone-500">
                    {new Date(String(item.created_at)).toLocaleString("en-GB")}
                  </p>
                  {item.note ? (
                    <p className="mt-2 text-sm text-stone-600">
                      {String(item.note)}
                    </p>
                  ) : null}
                </div>
              </li>
            ))}
          </ol>
        </section>
        <aside className="space-y-4">
          <div className="rounded-[12px] border border-stone-200 bg-white p-5">
            <h2 className="font-semibold">Shared document</h2>
            <p className="mt-3 flex items-center gap-2 text-sm text-stone-600">
              <FileText className="size-4" />
              {document.original_name}
            </p>
          </div>
          <div className="rounded-[12px] border border-stone-200 bg-white p-5">
            <h2 className="font-semibold">Application controls</h2>
            <p className="mt-2 text-sm leading-6 text-stone-600">
              Withdrawal is recorded permanently in the application history.
            </p>
            {canWithdraw ? (
              <div className="mt-4">
                <WithdrawButton applicationId={applicationId} />
              </div>
            ) : (
              <p className="mt-4 text-sm font-medium text-stone-500 capitalize">
                Application {String(application.current_stage)}
              </p>
            )}
          </div>
        </aside>
      </div>
    </>
  );
}

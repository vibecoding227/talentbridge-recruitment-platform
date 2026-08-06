import { FileText, LockKeyhole } from "lucide-react";
import Link from "next/link";

import { EmployerNoteForm } from "@/components/applications/employer-note-form";
import { PipelineControls } from "@/components/applications/pipeline-controls";
import { PageHeading } from "@/components/layout/page-heading";
import { buttonVariants } from "@/components/ui/button";
import { getEmployerApplication } from "@/lib/applications/queries";
import type { ApplicationStage } from "@/lib/applications/schemas";
import { cn } from "@/lib/utils";

export default async function EmployerApplicationPage({
  params,
}: {
  params: Promise<{ applicationId: string }>;
}) {
  const { applicationId } = await params;
  const application = await getEmployerApplication(applicationId);
  const job = application.job as unknown as { id: string; title: string };
  const document = application.document as unknown as {
    original_name: string;
  } | null;
  const conversation = application.conversation as unknown as {
    id: string;
  } | null;
  const snapshot = application.shared_profile_snapshot as {
    identity?: Record<string, unknown>;
    professional?: Record<string, unknown>;
    work_experience?: Array<Record<string, unknown>>;
    education?: Array<Record<string, unknown>>;
    skills?: Array<Record<string, unknown>>;
  };
  const answers =
    (application.screening_answers as Array<{
      prompt: string;
      answer: string;
    }>) ?? [];
  const notes = [
    ...((application.employer_notes as Array<Record<string, unknown>>) ?? []),
  ].sort((a, b) => String(b.created_at).localeCompare(String(a.created_at)));
  const history = [
    ...((application.application_status_history as Array<
      Record<string, unknown>
    >) ?? []),
  ].sort((a, b) => String(a.created_at).localeCompare(String(b.created_at)));
  return (
    <>
      <div className="flex flex-wrap items-start justify-between gap-4">
        <PageHeading
          eyebrow={job.title}
          title={String(
            snapshot.identity?.full_name ?? "Candidate application",
          )}
          description={`${String(snapshot.professional?.headline ?? "Professional candidate")} · Submitted ${new Date(application.submitted_at as string).toLocaleDateString("en-GB")}`}
        />
        <Link
          className={cn(buttonVariants({ variant: "secondary" }))}
          href={`/employer/jobs/${job.id}/applicants`}
        >
          Back to pipeline
        </Link>
        {conversation ? (
          <Link
            className={cn(buttonVariants())}
            href={`/employer/messages/${conversation.id}`}
          >
            Message candidate
          </Link>
        ) : null}
      </div>
      <div className="grid gap-6 xl:grid-cols-[1fr_360px]">
        <div className="space-y-6">
          <section className="rounded-[12px] border border-stone-200 bg-white p-6">
            <h2 className="text-lg font-semibold">
              Submitted profile snapshot
            </h2>
            <dl className="mt-5 grid gap-4 sm:grid-cols-2">
              <SnapshotItem label="Email" value={snapshot.identity?.email} />
              <SnapshotItem
                label="Location"
                value={`${String(snapshot.identity?.city ?? "")} ${String(snapshot.identity?.country_code ?? "")}`}
              />
              <SnapshotItem
                label="Preferred roles"
                value={(
                  snapshot.professional?.preferred_roles as string[] | undefined
                )?.join(", ")}
              />
              <SnapshotItem
                label="Work modes"
                value={(
                  snapshot.professional?.work_mode_preferences as
                    string[] | undefined
                )?.join(", ")}
              />
            </dl>
            <h3 className="mt-7 font-semibold">Professional summary</h3>
            <p className="mt-2 leading-7 text-stone-600">
              {String(
                snapshot.professional?.professional_summary ?? "Not provided",
              )}
            </p>
            <h3 className="mt-7 font-semibold">Skills</h3>
            <div className="mt-3 flex flex-wrap gap-2">
              {(snapshot.skills ?? []).map((skill, index) => (
                <span
                  className="rounded-full bg-teal-50 px-3 py-1.5 text-sm text-teal-900"
                  key={`${String(skill.name)}-${index}`}
                >
                  {String(skill.name)} · {String(skill.proficiency)}
                </span>
              ))}
            </div>
            <h3 className="mt-7 font-semibold">Work experience</h3>
            <div className="mt-3 space-y-3">
              {(snapshot.work_experience ?? []).map((experience, index) => (
                <article
                  className="rounded-[10px] border border-stone-200 p-4"
                  key={`${String(experience.employer_name)}-${index}`}
                >
                  <p className="font-medium">
                    {String(experience.job_title)} ·{" "}
                    {String(experience.employer_name)}
                  </p>
                  <p className="mt-1 text-sm text-stone-500">
                    {String(experience.started_on)}–
                    {experience.is_current
                      ? "Present"
                      : String(experience.ended_on ?? "")}
                  </p>
                  {experience.description ? (
                    <p className="mt-2 text-sm leading-6 text-stone-600">
                      {String(experience.description)}
                    </p>
                  ) : null}
                </article>
              ))}
            </div>
            <h3 className="mt-7 font-semibold">Education</h3>
            <div className="mt-3 space-y-3">
              {(snapshot.education ?? []).map((education, index) => (
                <article
                  className="rounded-[10px] border border-stone-200 p-4"
                  key={`${String(education.institution)}-${index}`}
                >
                  <p className="font-medium">
                    {String(education.qualification)}
                  </p>
                  <p className="mt-1 text-sm text-stone-500">
                    {String(education.institution)}
                  </p>
                </article>
              ))}
            </div>
          </section>
          <section className="rounded-[12px] border border-stone-200 bg-white p-6">
            <h2 className="text-lg font-semibold">Application information</h2>
            <h3 className="mt-5 text-sm font-semibold">Cover message</h3>
            <p className="mt-2 leading-7 whitespace-pre-line text-stone-600">
              {application.cover_message as string}
            </p>
            <h3 className="mt-6 text-sm font-semibold">Screening answers</h3>
            {answers.length ? (
              <div className="mt-3 space-y-4">
                {answers.map((answer) => (
                  <div key={answer.prompt}>
                    <p className="font-medium">{answer.prompt}</p>
                    <p className="mt-1 text-sm text-stone-600">
                      {answer.answer}
                    </p>
                  </div>
                ))}
              </div>
            ) : (
              <p className="mt-2 text-sm text-stone-500">
                No screening questions.
              </p>
            )}
          </section>
        </div>
        <aside className="space-y-5">
          <section className="rounded-[12px] border border-stone-200 bg-white p-5">
            <h2 className="font-semibold">Pipeline stage</h2>
            <p className="mt-2 text-sm text-stone-600 capitalize">
              Currently {String(application.current_stage)}
            </p>
            <div className="mt-4">
              <PipelineControls
                applicationId={applicationId}
                currentStage={application.current_stage as ApplicationStage}
              />
            </div>
          </section>
          <section className="rounded-[12px] border border-stone-200 bg-white p-5">
            <h2 className="flex items-center gap-2 font-semibold">
              <FileText className="size-4" /> Authorised CV
            </h2>
            {document && application.current_stage !== "withdrawn" ? (
              <Link
                className={cn(
                  buttonVariants({ variant: "secondary", size: "sm" }),
                  "mt-4 w-full",
                )}
                href={`/employer/applications/${applicationId}/cv`}
              >
                Download {document.original_name}
              </Link>
            ) : (
              <p className="mt-3 text-sm text-stone-500">
                CV access ended with withdrawal.
              </p>
            )}
          </section>
          <section className="rounded-[12px] border border-stone-200 bg-white p-5">
            <h2 className="flex items-center gap-2 font-semibold">
              <LockKeyhole className="size-4" /> Private notes
            </h2>
            <p className="mt-2 text-xs text-stone-500">
              Never visible to the candidate.
            </p>
            <div className="mt-4">
              <EmployerNoteForm applicationId={applicationId} />
            </div>
            <div className="mt-5 space-y-3">
              {notes.map((note) => (
                <article
                  className="rounded-[10px] bg-stone-50 p-3 text-sm text-stone-600"
                  key={String(note.id)}
                >
                  {String(note.body)}
                  <time className="mt-2 block text-xs text-stone-400">
                    {new Date(String(note.created_at)).toLocaleString("en-GB")}
                  </time>
                </article>
              ))}
            </div>
          </section>
          <section className="rounded-[12px] border border-stone-200 bg-white p-5">
            <h2 className="font-semibold">Status history</h2>
            <ol className="mt-4 space-y-3">
              {history.map((item) => (
                <li className="text-sm" key={String(item.id)}>
                  <span className="font-medium capitalize">
                    {String(item.to_stage)}
                  </span>
                  <time className="block text-xs text-stone-500">
                    {new Date(String(item.created_at)).toLocaleString("en-GB")}
                  </time>
                </li>
              ))}
            </ol>
          </section>
        </aside>
      </div>
    </>
  );
}

function SnapshotItem({ label, value }: { label: string; value: unknown }) {
  return (
    <div>
      <dt className="text-xs font-semibold tracking-wide text-stone-500 uppercase">
        {label}
      </dt>
      <dd className="mt-1 text-sm text-stone-800">
        {String(value || "Not provided")}
      </dd>
    </div>
  );
}

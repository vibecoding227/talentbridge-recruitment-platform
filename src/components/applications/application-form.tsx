"use client";

import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  FileText,
  ShieldCheck,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { useForm, useWatch } from "react-hook-form";

import { submitApplicationAction } from "@/app/actions/applications";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import type { ScreeningQuestion } from "@/lib/applications/queries";
import type { ApplicationFormValues } from "@/lib/applications/schemas";

type Cv = { id: string; original_name: string; is_default: boolean };
type Preview = {
  identity: Record<string, unknown> | null;
  professional: Record<string, unknown> | null;
  workExperience: Array<Record<string, unknown>>;
  education: Array<Record<string, unknown>>;
  skills: Array<{
    name?: string;
    proficiency: unknown;
    yearsExperience: unknown;
  }>;
};

export function ApplicationForm({
  jobId,
  jobTitle,
  companyName,
  cvs,
  questions,
  preview,
}: {
  jobId: string;
  jobTitle: string;
  companyName: string;
  cvs: Cv[];
  questions: ScreeningQuestion[];
  preview: Preview;
}) {
  const router = useRouter();
  const [step, setStep] = useState<1 | 2>(1);
  const [pending, startTransition] = useTransition();
  const [status, setStatus] = useState("");
  const {
    register,
    control,
    handleSubmit,
    trigger,
    formState: { errors },
  } = useForm<ApplicationFormValues>({
    defaultValues: {
      jobId,
      cvDocumentId: cvs.find((cv) => cv.is_default)?.id ?? cvs[0]?.id ?? "",
      coverMessage: "",
      screeningAnswers: questions.map((question) => ({
        questionId: question.id,
        answer: "",
      })),
      privacyAcknowledged: false,
    },
  });
  const values = useWatch({ control });
  const selectedCv = cvs.find((cv) => cv.id === values.cvDocumentId);

  async function review() {
    const valid = await trigger([
      "cvDocumentId",
      "coverMessage",
      "screeningAnswers",
    ]);
    if (valid) {
      setStatus("");
      setStep(2);
    }
  }

  const submit = (formValues: ApplicationFormValues) =>
    startTransition(async () => {
      const result = await submitApplicationAction(formValues);
      setStatus(result.message);
      if (result.ok && result.id)
        router.replace(`/candidate/applications/${result.id}`);
    });

  return (
    <form className="space-y-6" onSubmit={handleSubmit(submit)}>
      <ol className="flex gap-2 text-sm" aria-label="Application progress">
        <li
          className={
            step === 1
              ? "rounded-full bg-teal-800 px-4 py-2 font-semibold text-white"
              : "rounded-full bg-teal-50 px-4 py-2 text-teal-800"
          }
        >
          1. Application
        </li>
        <li
          className={
            step === 2
              ? "rounded-full bg-teal-800 px-4 py-2 font-semibold text-white"
              : "rounded-full bg-stone-100 px-4 py-2 text-stone-500"
          }
        >
          2. Review
        </li>
      </ol>
      {step === 1 ? (
        <>
          <section className="rounded-[12px] border border-stone-200 bg-white p-6">
            <h2 className="text-lg font-semibold">Apply to {jobTitle}</h2>
            <p className="mt-1 text-sm text-stone-500">{companyName}</p>
            <div className="mt-6 space-y-5">
              <Field
                error={errors.cvDocumentId?.message}
                htmlFor="cvDocumentId"
                label="CV to share"
              >
                <Select
                  id="cvDocumentId"
                  {...register("cvDocumentId", { required: "Select a CV." })}
                >
                  {cvs.map((cv) => (
                    <option key={cv.id} value={cv.id}>
                      {cv.original_name}
                      {cv.is_default ? " · Default" : ""}
                    </option>
                  ))}
                </Select>
              </Field>
              <Field
                error={errors.coverMessage?.message}
                htmlFor="coverMessage"
                label="Cover message"
              >
                <Textarea
                  id="coverMessage"
                  rows={8}
                  {...register("coverMessage", {
                    required: "Enter a cover message.",
                    minLength: {
                      value: 20,
                      message: "Use at least 20 characters.",
                    },
                    maxLength: 3000,
                  })}
                />
              </Field>
              {questions.map((question, index) => (
                <div key={question.id}>
                  <input
                    type="hidden"
                    {...register(`screeningAnswers.${index}.questionId`)}
                  />
                  <Field
                    error={errors.screeningAnswers?.[index]?.answer?.message}
                    htmlFor={`question-${question.id}`}
                    label={question.prompt}
                  >
                    <Textarea
                      id={`question-${question.id}`}
                      rows={4}
                      {...register(`screeningAnswers.${index}.answer`, {
                        required: question.required
                          ? "This answer is required."
                          : false,
                        maxLength: 2000,
                      })}
                    />
                  </Field>
                </div>
              ))}
            </div>
          </section>
          <Button disabled={!cvs.length} onClick={review} type="button">
            Review application <ArrowRight className="size-4" />
          </Button>
          {!cvs.length ? (
            <p className="text-sm text-red-700">Upload a CV before applying.</p>
          ) : null}
        </>
      ) : (
        <>
          <section className="rounded-[12px] border border-stone-200 bg-white p-6">
            <div className="flex items-center gap-3">
              <ShieldCheck className="size-6 text-teal-800" />
              <div>
                <h2 className="text-lg font-semibold">
                  Review what will be shared
                </h2>
                <p className="text-sm text-stone-500">
                  Nothing is submitted until you confirm below.
                </p>
              </div>
            </div>
            <div className="mt-7 grid gap-5 md:grid-cols-2">
              <ReviewBlock title="Selected CV">
                <p className="flex items-center gap-2">
                  <FileText className="size-4" />
                  {selectedCv?.original_name}
                </p>
              </ReviewBlock>
              <ReviewBlock title="Candidate information">
                <p className="font-medium text-stone-900">
                  {String(preview.identity?.full_name ?? "")}
                </p>
                <p>{String(preview.identity?.email ?? "")}</p>
                <p>{String(preview.identity?.phone ?? "No phone shared")}</p>
                <p>
                  {String(preview.identity?.city ?? "")}{" "}
                  {String(preview.identity?.country_code ?? "")}
                </p>
                <p className="mt-3 font-medium text-stone-900">
                  {String(preview.professional?.headline ?? "")}
                </p>
                <p>
                  {String(preview.professional?.professional_summary ?? "")}
                </p>
                <p>
                  Preferred roles:{" "}
                  {formatList(preview.professional?.preferred_roles)}
                </p>
                <p>
                  Work modes:{" "}
                  {formatList(preview.professional?.work_mode_preferences)}
                </p>
                <p>
                  Employment:{" "}
                  {formatList(preview.professional?.employment_preferences)}
                </p>
                <p>
                  Locations:{" "}
                  {formatList(preview.professional?.preferred_locations)}
                </p>
                <p>
                  Languages: {formatLanguages(preview.professional?.languages)}
                </p>
                <div className="mt-3">
                  <p className="font-medium text-stone-900">Experience</p>
                  {preview.workExperience.map((item, index) => (
                    <p key={`${String(item.employer_name)}-${index}`}>
                      {String(item.job_title)} at {String(item.employer_name)}
                    </p>
                  ))}
                </div>
                <div className="mt-3">
                  <p className="font-medium text-stone-900">Education</p>
                  {preview.education.map((item, index) => (
                    <p key={`${String(item.institution)}-${index}`}>
                      {String(item.qualification)} · {String(item.institution)}
                    </p>
                  ))}
                </div>
                <p className="mt-3">
                  Skills:{" "}
                  {preview.skills.map((skill) => skill.name).join(", ") ||
                    "None listed"}
                </p>
              </ReviewBlock>
              <ReviewBlock title="Cover message">
                <p className="whitespace-pre-line">{values.coverMessage}</p>
              </ReviewBlock>
              <ReviewBlock title="Screening answers">
                {questions.length ? (
                  questions.map((question, index) => (
                    <div className="mb-3" key={question.id}>
                      <p className="font-medium text-stone-900">
                        {question.prompt}
                      </p>
                      <p>{values.screeningAnswers?.[index]?.answer}</p>
                    </div>
                  ))
                ) : (
                  <p>No screening questions.</p>
                )}
              </ReviewBlock>
            </div>
            <label className="mt-6 flex gap-3 rounded-[10px] border border-teal-200 bg-teal-50 p-4 text-sm">
              <input
                className="mt-1 accent-teal-800"
                type="checkbox"
                {...register("privacyAcknowledged", { required: true })}
              />
              <span>
                <strong className="block text-teal-950">
                  Privacy disclosure
                </strong>
                <span className="mt-1 block leading-6 text-teal-900">
                  I confirm that TalentBridge may share the information shown
                  above with {companyName} for this application. The profile is
                  revalidated when submitted and the employer receives a
                  versioned snapshot.
                </span>
              </span>
            </label>
            {errors.privacyAcknowledged ? (
              <p className="mt-2 text-sm text-red-700">
                Confirm the privacy disclosure.
              </p>
            ) : null}
          </section>
          <div className="flex flex-wrap gap-3">
            <Button
              onClick={() => setStep(1)}
              type="button"
              variant="secondary"
            >
              <ArrowLeft className="size-4" /> Edit application
            </Button>
            <Button disabled={pending} type="submit">
              <CheckCircle2 className="size-4" />
              {pending ? "Submitting…" : "Confirm and submit"}
            </Button>
          </div>
        </>
      )}
      {status ? (
        <p className="text-sm text-red-700" role="status">
          {status}
        </p>
      ) : null}
    </form>
  );
}

function ReviewBlock({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div className="rounded-[10px] border border-stone-200 bg-[#faf9f6] p-4">
      <h3 className="mb-3 text-sm font-semibold text-stone-950">{title}</h3>
      <div className="space-y-1 text-sm leading-6 text-stone-600">
        {children}
      </div>
    </div>
  );
}

function formatList(value: unknown) {
  return Array.isArray(value) && value.length
    ? value.join(", ")
    : "Not provided";
}

function formatLanguages(value: unknown) {
  if (!Array.isArray(value) || !value.length) return "Not provided";
  return value
    .map((item) =>
      typeof item === "object" && item
        ? `${String((item as Record<string, unknown>).name)} (${String((item as Record<string, unknown>).proficiency)})`
        : String(item),
    )
    .join(", ");
}

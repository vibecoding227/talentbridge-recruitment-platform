"use server";

import { revalidatePath } from "next/cache";

import {
  applicationFormSchema,
  employerNoteSchema,
  employerTransitions,
  type ApplicationStage,
} from "@/lib/applications/schemas";
import { requireRole } from "@/lib/auth/dal";
import { createClient } from "@/lib/supabase/server";

export type ApplicationActionResult = {
  ok: boolean;
  message: string;
  id?: string;
};

export async function submitApplicationAction(
  input: unknown,
): Promise<ApplicationActionResult> {
  const profile = await requireRole("candidate");
  const parsed = applicationFormSchema.safeParse(input);
  if (!parsed.success)
    return {
      ok: false,
      message: "Review every application step before submitting.",
    };
  const value = parsed.data;
  const supabase = await createClient();
  const [
    jobResult,
    cvResult,
    duplicateResult,
    baseResult,
    candidateResult,
    experienceResult,
    educationResult,
    skillResult,
    authResult,
  ] = await Promise.all([
    supabase
      .from("jobs")
      .select(
        "id, title, status, moderation_status, closes_at, screening_questions",
      )
      .eq("id", value.jobId)
      .single(),
    supabase
      .from("uploaded_documents")
      .select("id, original_name")
      .eq("id", value.cvDocumentId)
      .eq("owner_id", profile.userId)
      .single(),
    supabase
      .from("applications")
      .select("id")
      .eq("candidate_id", profile.userId)
      .eq("job_id", value.jobId)
      .maybeSingle(),
    supabase
      .from("profiles")
      .select("full_name, phone, city, country_code")
      .eq("user_id", profile.userId)
      .single(),
    supabase
      .from("candidate_profiles")
      .select(
        "headline, professional_summary, preferred_roles, work_mode_preferences, employment_preferences, preferred_locations, languages",
      )
      .eq("user_id", profile.userId)
      .single(),
    supabase
      .from("work_experiences")
      .select(
        "employer_name, job_title, city, country_code, started_on, ended_on, is_current, description",
      )
      .eq("candidate_id", profile.userId)
      .order("started_on", { ascending: false }),
    supabase
      .from("education_records")
      .select(
        "institution, qualification, field_of_study, started_on, ended_on, description",
      )
      .eq("candidate_id", profile.userId),
    supabase
      .from("candidate_skills")
      .select("proficiency, years_experience, skill:skills(name)")
      .eq("candidate_id", profile.userId),
    supabase.auth.getUser(),
  ]);

  const job = jobResult.data;
  if (
    !job ||
    job.status !== "published" ||
    job.moderation_status !== "approved" ||
    (job.closes_at && new Date(job.closes_at).getTime() <= Date.now())
  )
    return {
      ok: false,
      message: "This job is no longer accepting applications.",
    };
  if (!cvResult.data)
    return {
      ok: false,
      message: "The selected CV is not available to this account.",
    };
  if (duplicateResult.data)
    return { ok: false, message: "You have already applied for this job." };

  const questions =
    (job.screening_questions as Array<{
      id: string;
      prompt: string;
      required: boolean;
    }> | null) ?? [];
  const submitted = new Map(
    value.screeningAnswers.map((answer) => [answer.questionId, answer.answer]),
  );
  if (
    value.screeningAnswers.some(
      (answer) =>
        !questions.some((question) => question.id === answer.questionId),
    ) ||
    questions.some(
      (question) => question.required && !submitted.get(question.id)?.trim(),
    )
  ) {
    return {
      ok: false,
      message: "Complete every required screening question.",
    };
  }
  const answers = questions.map((question) => ({
    question_id: question.id,
    prompt: question.prompt,
    answer: submitted.get(question.id) ?? "",
  }));
  const snapshot = {
    schema_version: 1,
    identity: {
      full_name: baseResult.data?.full_name,
      email: authResult.data.user?.email ?? null,
      phone: baseResult.data?.phone,
      city: baseResult.data?.city,
      country_code: baseResult.data?.country_code,
    },
    professional: candidateResult.data ?? {},
    work_experience: experienceResult.data ?? [],
    education: educationResult.data ?? [],
    skills: (skillResult.data ?? []).map((item) => ({
      name: (item.skill as unknown as { name: string } | null)?.name,
      proficiency: item.proficiency,
      years_experience: item.years_experience,
    })),
    selected_cv: { id: cvResult.data.id, name: cvResult.data.original_name },
  };
  const { data, error } = await supabase.rpc("submit_application", {
    p_job_id: value.jobId,
    p_cv_document_id: value.cvDocumentId,
    p_cover_message: value.coverMessage,
    p_screening_answers: answers,
    p_shared_profile_snapshot: snapshot,
    p_snapshot_schema_version: 1,
    p_privacy_notice_version: "1.0",
    p_privacy_acknowledged_at: new Date().toISOString(),
  });
  if (error || !data)
    return {
      ok: false,
      message:
        error?.code === "23505"
          ? "You have already applied for this job."
          : "The application could not be submitted.",
    };
  revalidatePath("/candidate/applications");
  revalidatePath(`/jobs/${value.jobId}`);
  return { ok: true, message: "Application submitted.", id: data as string };
}

export async function withdrawApplicationAction(
  applicationId: string,
): Promise<ApplicationActionResult> {
  await requireRole("candidate");
  const supabase = await createClient();
  const { error } = await supabase.rpc("withdraw_application", {
    p_application_id: applicationId,
  });
  if (error)
    return { ok: false, message: "This application cannot be withdrawn." };
  revalidatePath("/candidate/applications");
  return { ok: true, message: "Application withdrawn." };
}

export async function changeApplicationStageAction(
  applicationId: string,
  stage: ApplicationStage,
  note?: string,
): Promise<ApplicationActionResult> {
  await requireRole("employer");
  const supabase = await createClient();
  const { data: application } = await supabase
    .from("applications")
    .select("current_stage")
    .eq("id", applicationId)
    .single();
  const current = application?.current_stage as ApplicationStage | undefined;
  if (!current || !employerTransitions[current].includes(stage))
    return { ok: false, message: "That stage transition is not permitted." };
  const { error } = await supabase.rpc("change_application_stage", {
    p_application_id: applicationId,
    p_stage: stage,
    p_note: note?.trim() || undefined,
  });
  if (error)
    return {
      ok: false,
      message: "The application stage could not be updated.",
    };
  revalidatePath("/employer", "layout");
  revalidatePath("/candidate/applications");
  return { ok: true, message: `Application moved to ${stage}.` };
}

export async function addEmployerNoteAction(
  applicationId: string,
  input: unknown,
): Promise<ApplicationActionResult> {
  const profile = await requireRole("employer");
  const parsed = employerNoteSchema.safeParse(input);
  if (!parsed.success)
    return {
      ok: false,
      message: "Enter a note between 1 and 3,000 characters.",
    };
  const supabase = await createClient();
  const { data: application } = await supabase
    .from("applications")
    .select("job:jobs(company_id)")
    .eq("id", applicationId)
    .single();
  const job = application?.job as unknown as { company_id: string } | null;
  if (!job) return { ok: false, message: "The application is not authorised." };
  const { error } = await supabase.from("employer_notes").insert({
    application_id: applicationId,
    company_id: job.company_id,
    author_id: profile.userId,
    body: parsed.data,
  });
  if (error)
    return { ok: false, message: "The private note could not be saved." };
  revalidatePath(`/employer/applications/${applicationId}`);
  return { ok: true, message: "Private note added." };
}

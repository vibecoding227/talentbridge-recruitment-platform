import { notFound } from "next/navigation";

import { requireRole } from "@/lib/auth/dal";
import type { ApplicationStage } from "@/lib/applications/schemas";
import { createClient } from "@/lib/supabase/server";

export type ScreeningQuestion = {
  id: string;
  prompt: string;
  required: boolean;
};

export async function getApplicationFormData(jobId: string) {
  const profile = await requireRole("candidate");
  const supabase = await createClient();
  const [
    jobResult,
    cvsResult,
    existingResult,
    baseResult,
    candidateResult,
    experienceResult,
    educationResult,
    skillsResult,
    authResult,
  ] = await Promise.all([
    supabase
      .from("jobs")
      .select(
        "id, slug, title, summary, screening_questions, company:companies(name)",
      )
      .eq("id", jobId)
      .eq("status", "published")
      .eq("moderation_status", "approved")
      .single(),
    supabase
      .from("uploaded_documents")
      .select("id, original_name, is_default, created_at")
      .eq("owner_id", profile.userId)
      .order("is_default", { ascending: false })
      .order("created_at", { ascending: false }),
    supabase
      .from("applications")
      .select("id")
      .eq("candidate_id", profile.userId)
      .eq("job_id", jobId)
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
  if (!jobResult.data) notFound();
  const preview = {
    identity: {
      ...baseResult.data,
      email: authResult.data.user?.email ?? null,
    },
    professional: candidateResult.data,
    workExperience: experienceResult.data ?? [],
    education: educationResult.data ?? [],
    skills: (skillsResult.data ?? []).map((item) => ({
      name: (item.skill as unknown as { name: string } | null)?.name,
      proficiency: item.proficiency,
      yearsExperience: item.years_experience,
    })),
  };
  return {
    job: jobResult.data,
    questions:
      (jobResult.data.screening_questions as ScreeningQuestion[] | null) ?? [],
    cvs: cvsResult.data ?? [],
    existingApplicationId:
      (existingResult.data?.id as string | undefined) ?? null,
    preview,
  };
}

export async function getCandidateApplications() {
  const profile = await requireRole("candidate");
  const supabase = await createClient();
  const { data } = await supabase
    .from("applications")
    .select(
      "id, current_stage, submitted_at, updated_at, job:jobs(title, slug, company:companies(name))",
    )
    .eq("candidate_id", profile.userId)
    .order("submitted_at", { ascending: false });
  return data ?? [];
}

export async function getCandidateApplication(applicationId: string) {
  const profile = await requireRole("candidate");
  const supabase = await createClient();
  const { data } = await supabase
    .from("applications")
    .select(
      "*, job:jobs(title, slug, company:companies(name)), document:uploaded_documents(original_name), conversation:conversations(id), application_status_history(*)",
    )
    .eq("id", applicationId)
    .eq("candidate_id", profile.userId)
    .single();
  if (!data) notFound();
  return data;
}

export async function getEmployerApplicants(
  jobId: string,
  stage?: ApplicationStage,
) {
  await requireRole("employer");
  const supabase = await createClient();
  const { data: job } = await supabase
    .from("jobs")
    .select("id, title")
    .eq("id", jobId)
    .single();
  if (!job) notFound();
  let query = supabase
    .from("applications")
    .select("id, current_stage, submitted_at, shared_profile_snapshot")
    .eq("job_id", jobId)
    .order("submitted_at", { ascending: false });
  if (stage) query = query.eq("current_stage", stage);
  const { data } = await query;
  return { job, applications: data ?? [] };
}

export async function getEmployerApplication(applicationId: string) {
  await requireRole("employer");
  const supabase = await createClient();
  const { data } = await supabase
    .from("applications")
    .select(
      "*, job:jobs(id, title, company_id), document:uploaded_documents(id, original_name), conversation:conversations(id), application_status_history(*), employer_notes(*)",
    )
    .eq("id", applicationId)
    .single();
  if (!data) notFound();
  return data;
}

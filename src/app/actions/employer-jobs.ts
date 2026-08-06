"use server";

import { revalidatePath } from "next/cache";

import { requireRole } from "@/lib/auth/dal";
import { jobSchema, lines, slugify } from "@/lib/employer/schemas";
import { createClient } from "@/lib/supabase/server";

export type JobActionResult = { ok: boolean; message: string; id?: string };

export async function saveJobAction(input: unknown): Promise<JobActionResult> {
  await requireRole("employer");
  const parsed = jobSchema.safeParse(input);
  if (!parsed.success)
    return { ok: false, message: "Review the job details and try again." };
  const value = parsed.data;
  const supabase = await createClient();
  const { data: membership } = await supabase
    .from("company_members")
    .select("company_id")
    .eq("member_role", "owner")
    .single();
  if (!membership)
    return { ok: false, message: "Create your company before adding a job." };

  let slug = `${slugify(value.title)}-${membership.company_id.slice(0, 6)}`;
  if (value.id) {
    const { data: existing } = await supabase
      .from("jobs")
      .select("slug")
      .eq("id", value.id)
      .eq("company_id", membership.company_id)
      .single();
    if (!existing)
      return {
        ok: false,
        message: "The job was not found or is not authorised.",
      };
    slug = existing.slug as string;
  }

  const screeningQuestions = lines(value.screeningQuestionsText).map(
    (prompt) => ({
      id: crypto.randomUUID(),
      prompt,
      required: true,
    }),
  );
  const { data, error } = await supabase.rpc("save_employer_job", {
    // Postgres accepts NULL here to distinguish create from update; generated
    // RPC types do not currently express nullable function arguments.
    p_job_id: value.id ?? (null as unknown as string),
    p_company_id: membership.company_id,
    p_job: {
      slug,
      title: value.title,
      summary: value.summary,
      description: value.description,
      responsibilities: lines(value.responsibilitiesText),
      requirements: lines(value.requirementsText),
      city: value.city,
      country_code: value.countryCode,
      work_mode: value.workMode,
      employment_type: value.employmentType,
      experience_level: value.experienceLevel,
      industry: value.industry,
      salary_min: value.salaryMin ?? "",
      salary_max: value.salaryMax ?? "",
      salary_currency: value.salaryCurrency,
      salary_visible: value.salaryVisible,
      screening_questions: screeningQuestions,
    },
    p_skills: value.skills.map((skill) => ({
      skill_id: skill.skillId,
      requirement_type: skill.requirementType,
      minimum_proficiency: "intermediate",
    })),
  });
  if (error || !data)
    return { ok: false, message: "The job could not be saved." };
  revalidatePath("/employer/jobs");
  revalidatePath("/jobs");
  return {
    ok: true,
    message: value.id ? "Job updated." : "Draft job created.",
    id: data as string,
  };
}

export async function changeJobStatusAction(
  jobId: string,
  status: unknown,
): Promise<JobActionResult> {
  await requireRole("employer");
  if (
    !/^[0-9a-f-]{36}$/i.test(jobId) ||
    !["published", "paused", "closed"].includes(String(status))
  )
    return { ok: false, message: "Invalid job status request." };
  const supabase = await createClient();
  const nextStatus = String(status) as "published" | "paused" | "closed";
  const { error } = await supabase.rpc("change_job_status", {
    p_job_id: jobId,
    p_status: nextStatus,
  });
  if (error)
    return { ok: false, message: "That status change is not permitted." };
  revalidatePath("/employer/jobs");
  revalidatePath("/jobs");
  return {
    ok: true,
    message:
      status === "published"
        ? "Job submitted for review."
        : `Job ${String(status)}.`,
  };
}

import { notFound } from "next/navigation";

import { requireRole } from "@/lib/auth/dal";
import type { CompanyFormValues, JobFormValues } from "@/lib/employer/schemas";
import { createClient } from "@/lib/supabase/server";

export type EmployerCompany = {
  id: string;
  name: string;
  slug: string;
  tagline: string | null;
  description: string | null;
  industry: string;
  company_size: CompanyFormValues["companySize"] | null;
  website_url: string | null;
  city: string | null;
  country_code: string | null;
  logo_path: string | null;
  is_public: boolean;
};

export async function getEmployerCompany() {
  const profile = await requireRole("employer");
  const supabase = await createClient();
  const { data } = await supabase
    .from("company_members")
    .select("company:companies(*)")
    .eq("user_id", profile.userId)
    .eq("member_role", "owner")
    .maybeSingle();
  const company = data?.company as unknown as EmployerCompany | null;
  return { profile, supabase, company: company ?? null };
}

export async function getCompanyFormData() {
  const { profile, supabase, company } = await getEmployerCompany();
  const { data: employer } = await supabase
    .from("employer_profiles")
    .select("job_title")
    .eq("user_id", profile.userId)
    .single();
  const values: CompanyFormValues = {
    name: company?.name ?? "",
    tagline: company?.tagline ?? "",
    description: company?.description ?? "",
    industry: company?.industry ?? "",
    companySize: company?.company_size ?? "11-50",
    websiteUrl: company?.website_url ?? "",
    city: company?.city ?? "",
    countryCode: company?.country_code ?? "LU",
    isPublic: company?.is_public ?? false,
    employerJobTitle: (employer?.job_title as string | null) ?? "",
  };
  return { profile, company, values };
}

export async function getEmployerJobs() {
  const { company, supabase } = await getEmployerCompany();
  if (!company) return { company: null, jobs: [] };
  const { data } = await supabase
    .from("jobs")
    .select(
      "id, title, slug, status, moderation_status, updated_at, published_at",
    )
    .eq("company_id", company.id)
    .order("updated_at", { ascending: false });
  return { company, jobs: data ?? [] };
}

export async function getEmployerJobFormData(jobId?: string) {
  const { company, supabase } = await getEmployerCompany();
  if (!company) return { company: null, job: null, skills: [] };
  const [{ data: skills }, jobResult] = await Promise.all([
    supabase.from("skills").select("id, name").order("name"),
    jobId
      ? supabase
          .from("jobs")
          .select("*, job_skills(skill_id, requirement_type)")
          .eq("id", jobId)
          .eq("company_id", company.id)
          .single()
      : Promise.resolve({ data: null }),
  ]);
  if (jobId && !jobResult.data) notFound();
  return { company, job: jobResult.data, skills: skills ?? [] };
}

export function mapJobFormValues(
  job: Record<string, unknown> | null,
): JobFormValues {
  const selected =
    (job?.job_skills as Array<Record<string, unknown>> | undefined) ?? [];
  return {
    id: job?.id as string | undefined,
    title: (job?.title as string) ?? "",
    summary: (job?.summary as string) ?? "",
    description: (job?.description as string) ?? "",
    responsibilitiesText: ((job?.responsibilities as string[]) ?? []).join(
      "\n",
    ),
    requirementsText: ((job?.requirements as string[]) ?? []).join("\n"),
    city: (job?.city as string) ?? "",
    countryCode: (job?.country_code as string) ?? "LU",
    workMode: (job?.work_mode as JobFormValues["workMode"]) ?? "hybrid",
    employmentType:
      (job?.employment_type as JobFormValues["employmentType"]) ?? "full_time",
    experienceLevel:
      (job?.experience_level as JobFormValues["experienceLevel"]) ?? "mid",
    industry: (job?.industry as string) ?? "Technology",
    salaryMin: (job?.salary_min as number | null) ?? undefined,
    salaryMax: (job?.salary_max as number | null) ?? undefined,
    salaryCurrency: (job?.salary_currency as string) ?? "EUR",
    salaryVisible: job ? Boolean(job.salary_visible) : true,
    screeningQuestionsText: (
      (job?.screening_questions as Array<{ prompt: string }>) ?? []
    )
      .map((item) => item.prompt)
      .join("\n"),
    skills: selected.map((item) => ({
      skillId: item.skill_id as string,
      requirementType: item.requirement_type as "required" | "preferred",
    })),
  };
}

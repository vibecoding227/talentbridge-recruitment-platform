import { requireRole } from "@/lib/auth/dal";
import type { CandidateProfileFormValues } from "@/lib/candidate/schemas";
import { createClient } from "@/lib/supabase/server";

export type SkillOption = { id: string; name: string; slug: string };

export async function getCandidateProfilePageData(): Promise<{
  values: CandidateProfileFormValues;
  skillOptions: SkillOption[];
}> {
  const profile = await requireRole("candidate");
  const supabase = await createClient();
  const [
    baseProfileResult,
    candidateResult,
    experiencesResult,
    educationResult,
    skillsResult,
    selectedSkillsResult,
  ] = await Promise.all([
    supabase
      .from("profiles")
      .select("phone, city, country_code")
      .eq("user_id", profile.userId)
      .single(),
    supabase
      .from("candidate_profiles")
      .select("*")
      .eq("user_id", profile.userId)
      .single(),
    supabase
      .from("work_experiences")
      .select("*")
      .eq("candidate_id", profile.userId)
      .order("started_on", { ascending: false }),
    supabase
      .from("education_records")
      .select("*")
      .eq("candidate_id", profile.userId)
      .order("ended_on", { ascending: false, nullsFirst: true }),
    supabase.from("skills").select("id, name, slug").order("name"),
    supabase
      .from("candidate_skills")
      .select("skill_id, proficiency, years_experience")
      .eq("candidate_id", profile.userId),
  ]);

  const candidate = candidateResult.data;
  const baseProfile = baseProfileResult.data;
  const languages = Array.isArray(candidate?.languages)
    ? (candidate.languages as Array<{
        name: string;
        proficiency: "basic" | "conversational" | "professional" | "native";
      }>)
    : [];

  return {
    skillOptions: (skillsResult.data ?? []) as SkillOption[],
    values: {
      fullName: profile.fullName,
      phone: (baseProfile?.phone as string | null) ?? "",
      city: (baseProfile?.city as string | null) ?? "",
      countryCode: (baseProfile?.country_code as string | null) ?? "",
      headline: (candidate?.headline as string | null) ?? "",
      professionalSummary:
        (candidate?.professional_summary as string | null) ?? "",
      preferredRolesText: (
        (candidate?.preferred_roles as string[] | null) ?? []
      ).join(", "),
      workModePreferences:
        (candidate?.work_mode_preferences as CandidateProfileFormValues["workModePreferences"]) ??
        [],
      employmentPreferences:
        (candidate?.employment_preferences as CandidateProfileFormValues["employmentPreferences"]) ??
        [],
      preferredLocationsText: (
        (candidate?.preferred_locations as string[] | null) ?? []
      ).join(", "),
      salaryExpectationMin:
        (candidate?.salary_expectation_min as number | null) ?? 50000,
      salaryCurrency: (candidate?.salary_currency as string | null) ?? "EUR",
      languages,
      experiences: (experiencesResult.data ?? []).map((item) => ({
        employerName: item.employer_name as string,
        jobTitle: item.job_title as string,
        city: (item.city as string | null) ?? "",
        countryCode: (item.country_code as string | null) ?? "",
        startedOn: item.started_on as string,
        endedOn: (item.ended_on as string | null) ?? "",
        isCurrent: Boolean(item.is_current),
        description: (item.description as string | null) ?? "",
      })),
      education: (educationResult.data ?? []).map((item) => ({
        institution: item.institution as string,
        qualification: item.qualification as string,
        fieldOfStudy: (item.field_of_study as string | null) ?? "",
        startedOn: (item.started_on as string | null) ?? "",
        endedOn: (item.ended_on as string | null) ?? "",
        description: (item.description as string | null) ?? "",
      })),
      skills: (selectedSkillsResult.data ?? []).map((item) => ({
        skillId: item.skill_id as string,
        proficiency:
          item.proficiency as CandidateProfileFormValues["skills"][number]["proficiency"],
        yearsExperience: Number(item.years_experience ?? 0),
      })),
    },
  };
}

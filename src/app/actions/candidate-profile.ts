"use server";

import { revalidatePath } from "next/cache";

import { requireRole } from "@/lib/auth/dal";
import { candidateProfileSchema } from "@/lib/candidate/schemas";
import { createClient } from "@/lib/supabase/server";

export type CandidateProfileActionResult = {
  ok: boolean;
  message: string;
  errors?: Record<string, string[]>;
};

export async function saveCandidateProfileAction(
  input: unknown,
): Promise<CandidateProfileActionResult> {
  await requireRole("candidate");
  const parsed = candidateProfileSchema.safeParse(input);
  if (!parsed.success) {
    return {
      ok: false,
      message: "Review the profile details and try again.",
      errors: parsed.error.flatten().fieldErrors,
    };
  }

  const value = parsed.data;
  const supabase = await createClient();
  const { error } = await supabase.rpc("save_candidate_profile", {
    profile_payload: {
      full_name: value.fullName,
      phone: value.phone,
      city: value.city,
      country_code: value.countryCode,
      headline: value.headline,
      professional_summary: value.professionalSummary,
      preferred_roles: value.preferredRoles,
      work_mode_preferences: value.workModePreferences,
      employment_preferences: value.employmentPreferences,
      preferred_locations: value.preferredLocations,
      salary_expectation_min: value.salaryExpectationMin,
      salary_currency: value.salaryCurrency,
      languages: value.languages,
      onboarding_completed: true,
    },
    experience_payload: value.experiences.map((item) => ({
      employer_name: item.employerName,
      job_title: item.jobTitle,
      city: item.city,
      country_code: item.countryCode,
      started_on: item.startedOn,
      ended_on: item.isCurrent ? null : item.endedOn || null,
      is_current: item.isCurrent,
      description: item.description,
    })),
    education_payload: value.education.map((item) => ({
      institution: item.institution,
      qualification: item.qualification,
      field_of_study: item.fieldOfStudy,
      started_on: item.startedOn || null,
      ended_on: item.endedOn || null,
      description: item.description,
    })),
    skill_payload: value.skills.map((item) => ({
      skill_id: item.skillId,
      proficiency: item.proficiency,
      years_experience: item.yearsExperience,
    })),
  });

  if (error)
    return {
      ok: false,
      message: "Your profile could not be saved. Please try again.",
    };

  revalidatePath("/candidate/profile");
  revalidatePath("/candidate/dashboard");
  return { ok: true, message: "Profile saved." };
}

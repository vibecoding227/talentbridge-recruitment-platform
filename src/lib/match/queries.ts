import { notFound } from "next/navigation";

import { requireRole } from "@/lib/auth/dal";
import { createMatchAnalyzer, type MatchInput } from "@/lib/match/analyzer";
import { createClient } from "@/lib/supabase/server";

function experienceYears(records: Array<Record<string, unknown>>) {
  const months = records.reduce((total, record) => {
    const start = new Date(String(record.started_on));
    const end = record.is_current
      ? new Date()
      : new Date(String(record.ended_on ?? record.started_on));
    return (
      total +
      Math.max(
        0,
        (end.getFullYear() - start.getFullYear()) * 12 +
          end.getMonth() -
          start.getMonth(),
      )
    );
  }, 0);
  return Math.round((months / 12) * 10) / 10;
}

export async function getApplicationMatch(applicationId: string) {
  const profile = await requireRole("candidate");
  const supabase = await createClient();
  const { data } = await supabase
    .from("applications")
    .select(
      "id, cover_message, shared_profile_snapshot, job:jobs(title, summary, description, requirements, city, country_code, work_mode, experience_level, job_skills(requirement_type, skill:skills(name)))",
    )
    .eq("id", applicationId)
    .eq("candidate_id", profile.userId)
    .single();
  if (!data) notFound();
  const snapshot = data.shared_profile_snapshot as {
    identity?: Record<string, unknown>;
    professional?: Record<string, unknown>;
    work_experience?: Array<Record<string, unknown>>;
    skills?: Array<{ name?: string }>;
  };
  const job = data.job as unknown as Record<string, unknown>;
  const jobSkills =
    (job.job_skills as Array<{
      requirement_type: string;
      skill: { name: string };
    }>) ?? [];
  const professional = snapshot.professional ?? {};
  const input: MatchInput = {
    candidate: {
      skills: (snapshot.skills ?? [])
        .map((skill) => skill.name ?? "")
        .filter(Boolean),
      experienceYears: experienceYears(snapshot.work_experience ?? []),
      preferredLocations: [
        ...((professional.preferred_locations as string[] | undefined) ?? []),
        String(snapshot.identity?.city ?? ""),
        String(snapshot.identity?.country_code ?? ""),
      ].filter(Boolean),
      workModes:
        (professional.work_mode_preferences as string[] | undefined) ?? [],
      text: [
        professional.headline,
        professional.professional_summary,
        data.cover_message,
        ...(snapshot.work_experience ?? []).map((record) => record.description),
      ]
        .filter(Boolean)
        .join(" "),
      hasSummary: Boolean(professional.professional_summary),
    },
    job: {
      requiredSkills: jobSkills
        .filter((skill) => skill.requirement_type === "required")
        .map((skill) => skill.skill.name),
      preferredSkills: jobSkills
        .filter((skill) => skill.requirement_type === "preferred")
        .map((skill) => skill.skill.name),
      experienceLevel:
        job.experience_level as MatchInput["job"]["experienceLevel"],
      city: (job.city as string | null) ?? null,
      countryCode: (job.country_code as string | null) ?? null,
      workMode: job.work_mode as MatchInput["job"]["workMode"],
      text: [
        job.title,
        job.summary,
        job.description,
        ...((job.requirements as string[]) ?? []),
      ]
        .filter(Boolean)
        .join(" "),
    },
  };
  return {
    title: job.title as string,
    result: createMatchAnalyzer().analyze(input),
  };
}

import type { JobFilters } from "@/lib/jobs/filters";
import { createClient } from "@/lib/supabase/server";

export type JobListItem = {
  id: string;
  slug: string;
  title: string;
  summary: string;
  city: string | null;
  countryCode: string | null;
  workMode: "remote" | "hybrid" | "on_site";
  employmentType: string;
  experienceLevel: string;
  industry: string;
  salaryMin: number | null;
  salaryMax: number | null;
  salaryCurrency: string | null;
  salaryVisible: boolean;
  publishedAt: string;
  companyId: string;
  companyName: string;
  companySlug: string;
};

function mapJob(item: Record<string, unknown>): JobListItem {
  return {
    id: item.id as string,
    slug: item.slug as string,
    title: item.title as string,
    summary: item.summary as string,
    city: (item.city as string | null) ?? null,
    countryCode: (item.country_code as string | null) ?? null,
    workMode: item.work_mode as JobListItem["workMode"],
    employmentType: item.employment_type as string,
    experienceLevel: item.experience_level as string,
    industry: item.industry as string,
    salaryMin: (item.salary_min as number | null) ?? null,
    salaryMax: (item.salary_max as number | null) ?? null,
    salaryCurrency: (item.salary_currency as string | null) ?? null,
    salaryVisible: Boolean(item.salary_visible),
    publishedAt: item.published_at as string,
    companyId: item.company_id as string,
    companyName: item.company_name as string,
    companySlug: item.company_slug as string,
  };
}

export async function searchJobs(filters: JobFilters) {
  try {
    const supabase = await createClient();
    const { data, error } = await supabase.rpc("search_jobs", {
      p_query: filters.q ?? null,
      p_location: filters.location ?? null,
      p_work_modes: filters.workModes.length ? filters.workModes : null,
      p_employment_types: filters.employmentTypes.length
        ? filters.employmentTypes
        : null,
      p_salary_min: filters.salaryMin ?? null,
      p_currency: filters.currency ?? null,
      p_experience_levels: filters.experienceLevels.length
        ? filters.experienceLevels
        : null,
      p_industries: filters.industries.length ? filters.industries : null,
      p_skill_slugs: filters.skills.length ? filters.skills : null,
      p_posted_within_days: filters.postedWithin ?? null,
      p_company_slug: filters.company ?? null,
      p_sort: filters.sort,
      p_page: filters.page,
      p_page_size: 12,
    });
    if (error) throw error;
    const rows = (data ?? []) as Array<Record<string, unknown>>;
    return { jobs: rows.map(mapJob), total: Number(rows[0]?.total_count ?? 0) };
  } catch {
    return { jobs: [] as JobListItem[], total: 0 };
  }
}

export async function getJobFilterOptions() {
  try {
    const supabase = await createClient();
    const [skills, companies, industries] = await Promise.all([
      supabase.from("skills").select("name, slug").order("name"),
      supabase
        .from("companies")
        .select("name, slug")
        .eq("is_public", true)
        .order("name"),
      supabase
        .from("jobs")
        .select("industry")
        .eq("status", "published")
        .eq("moderation_status", "approved"),
    ]);
    return {
      skills: (skills.data ?? []) as Array<{ name: string; slug: string }>,
      companies: (companies.data ?? []) as Array<{
        name: string;
        slug: string;
      }>,
      industries: [
        ...new Set(
          (industries.data ?? []).map((item) => item.industry as string),
        ),
      ].sort(),
    };
  } catch {
    return { skills: [], companies: [], industries: [] };
  }
}

export async function getJobBySlug(slug: string) {
  try {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from("jobs")
      .select(
        "*, company:companies!inner(id, name, slug, tagline, city, country_code), job_skills(requirement_type, minimum_proficiency, skill:skills(id, name, slug))",
      )
      .eq("slug", slug)
      .eq("status", "published")
      .eq("moderation_status", "approved")
      .single();
    if (error) return null;
    return data as Record<string, unknown>;
  } catch {
    return null;
  }
}

import { createClient } from "@/lib/supabase/server";

export async function getPublicCompanies() {
  try {
    const supabase = await createClient();
    const { data } = await supabase
      .from("companies")
      .select(
        "id, name, slug, tagline, industry, company_size, city, country_code, logo_path",
      )
      .eq("is_public", true)
      .order("name");
    return (data ?? []).map((company) => ({
      ...company,
      logoUrl: company.logo_path
        ? supabase.storage
            .from("company-assets")
            .getPublicUrl(company.logo_path as string).data.publicUrl
        : null,
    }));
  } catch {
    return [];
  }
}

export async function getPublicCompany(slug: string) {
  try {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from("companies")
      .select(
        "*, jobs(id, slug, title, summary, work_mode, employment_type, city, country_code, published_at)",
      )
      .eq("slug", slug)
      .eq("is_public", true)
      .eq("jobs.status", "published")
      .eq("jobs.moderation_status", "approved")
      .single();
    if (error || !data) return null;
    return {
      ...data,
      logoUrl: data.logo_path
        ? supabase.storage
            .from("company-assets")
            .getPublicUrl(data.logo_path as string).data.publicUrl
        : null,
    } as Record<string, unknown>;
  } catch {
    return null;
  }
}

import { requireAdmin } from "@/lib/auth/dal";
import { createClient } from "@/lib/supabase/server";

export async function getAdminMetrics() {
  await requireAdmin();
  const supabase = await createClient();
  const [users, companies, jobs, applications, reports, pending] =
    await Promise.all([
      supabase
        .from("profiles")
        .select("user_id", { count: "exact", head: true }),
      supabase.from("companies").select("id", { count: "exact", head: true }),
      supabase.from("jobs").select("id", { count: "exact", head: true }),
      supabase
        .from("applications")
        .select("id", { count: "exact", head: true }),
      supabase
        .from("reports")
        .select("id", { count: "exact", head: true })
        .eq("status", "open"),
      supabase
        .from("jobs")
        .select("id", { count: "exact", head: true })
        .eq("moderation_status", "pending_review"),
    ]);
  return {
    users: users.count ?? 0,
    companies: companies.count ?? 0,
    jobs: jobs.count ?? 0,
    applications: applications.count ?? 0,
    openReports: reports.count ?? 0,
    pendingJobs: pending.count ?? 0,
  };
}

export async function getAdminPendingJobs() {
  await requireAdmin();
  const supabase = await createClient();
  const { data } = await supabase
    .from("jobs")
    .select(
      "id, title, status, moderation_status, created_at, company:companies(name)",
    )
    .eq("moderation_status", "pending_review")
    .order("created_at", { ascending: false });
  return data ?? [];
}

export async function getAdminUsers() {
  await requireAdmin();
  const supabase = await createClient();
  const { data } = await supabase
    .from("profiles")
    .select(
      "user_id, full_name, account_role, onboarding_completed, is_demo, created_at",
    )
    .order("created_at", { ascending: false })
    .limit(100);
  return data ?? [];
}

export async function getAdminReports() {
  await requireAdmin();
  const supabase = await createClient();
  const { data } = await supabase
    .from("reports")
    .select(
      "id, target_type, target_id, reason, details, status, created_at, reporter:profiles(full_name)",
    )
    .order("created_at", { ascending: false })
    .limit(100);
  return data ?? [];
}

export async function getAdminActivity() {
  await requireAdmin();
  const supabase = await createClient();
  const [users, jobs, applications, reports] = await Promise.all([
    supabase
      .from("profiles")
      .select("user_id, full_name, created_at")
      .order("created_at", { ascending: false })
      .limit(10),
    supabase
      .from("jobs")
      .select("id, title, created_at")
      .order("created_at", { ascending: false })
      .limit(10),
    supabase
      .from("applications")
      .select("id, submitted_at")
      .order("submitted_at", { ascending: false })
      .limit(10),
    supabase
      .from("reports")
      .select("id, reason, created_at")
      .order("created_at", { ascending: false })
      .limit(10),
  ]);
  return [
    ...(users.data ?? []).map((item) => ({
      id: `user-${item.user_id}`,
      label: `User joined: ${item.full_name}`,
      at: item.created_at as string,
    })),
    ...(jobs.data ?? []).map((item) => ({
      id: `job-${item.id}`,
      label: `Job created: ${item.title}`,
      at: item.created_at as string,
    })),
    ...(applications.data ?? []).map((item) => ({
      id: `application-${item.id}`,
      label: "Application submitted",
      at: item.submitted_at as string,
    })),
    ...(reports.data ?? []).map((item) => ({
      id: `report-${item.id}`,
      label: `Report opened: ${item.reason}`,
      at: item.created_at as string,
    })),
  ]
    .sort((a, b) => b.at.localeCompare(a.at))
    .slice(0, 30);
}

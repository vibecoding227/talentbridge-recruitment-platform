import { requireRole, type AccountRole } from "@/lib/auth/dal";
import { notificationHref } from "@/lib/notifications/links";
import { createClient } from "@/lib/supabase/server";

export async function getNotifications(role: AccountRole) {
  const profile = await requireRole(role);
  const supabase = await createClient();
  const { data } = await supabase
    .from("notifications")
    .select(
      "id, notification_type, title, body, resource_type, resource_id, read_at, created_at",
    )
    .eq("user_id", profile.userId)
    .order("created_at", { ascending: false })
    .limit(100);
  const notifications = data ?? [];
  const jobIds = notifications
    .filter((item) => item.resource_type === "job")
    .map((item) => item.resource_id as string);
  const { data: jobs } = jobIds.length
    ? await supabase.from("jobs").select("id, slug").in("id", jobIds)
    : { data: [] };
  const jobSlugs = new Map(
    (jobs ?? []).map((job) => [job.id as string, job.slug as string]),
  );
  return {
    profile,
    unread: notifications.filter((item) => !item.read_at).length,
    notifications: notifications.map((item) => ({
      ...item,
      href: notificationHref(
        item as { resource_type: string; resource_id: string },
        role,
        jobSlugs.get(item.resource_id as string),
      ),
    })),
  };
}

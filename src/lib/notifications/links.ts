import type { AccountRole } from "@/lib/auth/dal";

export type NotificationResource = {
  resource_type: string;
  resource_id: string;
};

export function notificationHref(
  notification: NotificationResource,
  role: AccountRole,
  jobSlug?: string | null,
) {
  if (notification.resource_type === "job")
    return jobSlug ? `/jobs/${jobSlug}` : "/jobs";
  if (notification.resource_type === "application")
    return `/${role}/applications/${notification.resource_id}`;
  if (notification.resource_type === "conversation")
    return `/${role}/messages/${notification.resource_id}`;
  return `/${role}/notifications`;
}

import { Bell, CheckCheck } from "lucide-react";
import Link from "next/link";

import {
  markAllNotificationsReadAction,
  markNotificationReadAction,
} from "@/app/actions/notifications";
import { NotificationRefresh } from "@/components/notifications/notification-refresh";
import { PageHeading } from "@/components/layout/page-heading";
import { Button } from "@/components/ui/button";
import type { AccountRole } from "@/lib/auth/dal";
import { getNotifications } from "@/lib/notifications/queries";

export async function NotificationCenter({ role }: { role: AccountRole }) {
  const data = await getNotifications(role);
  return (
    <>
      <NotificationRefresh userId={data.profile.userId} />
      <div className="flex flex-wrap items-start justify-between gap-4">
        <PageHeading
          eyebrow={`${data.unread} unread`}
          title="Notifications"
          description="Durable updates for applications, messages and saved roles. Links are derived from trusted resource types."
        />
        {data.unread ? (
          <form action={markAllNotificationsReadAction}>
            <Button type="submit" variant="secondary">
              <CheckCheck className="size-4" /> Mark all read
            </Button>
          </form>
        ) : null}
      </div>
      {data.notifications.length ? (
        <div className="space-y-3">
          {data.notifications.map((notification) => (
            <article
              className={
                notification.read_at
                  ? "rounded-[12px] border border-stone-200 bg-white p-5"
                  : "rounded-[12px] border border-teal-200 bg-teal-50/60 p-5"
              }
              key={notification.id as string}
            >
              <div className="flex items-start justify-between gap-4">
                <div className="flex min-w-0 gap-4">
                  <Bell className="mt-1 size-5 shrink-0 text-teal-800" />
                  <div>
                    <Link
                      className="font-semibold hover:text-teal-900"
                      href={notification.href}
                    >
                      {notification.title as string}
                    </Link>
                    <p className="mt-1 text-sm leading-6 text-stone-600">
                      {notification.body as string}
                    </p>
                    <time className="mt-2 block text-xs text-stone-400">
                      {new Date(
                        notification.created_at as string,
                      ).toLocaleString("en-GB")}
                    </time>
                  </div>
                </div>
                {!notification.read_at ? (
                  <form
                    action={markNotificationReadAction.bind(
                      null,
                      notification.id as string,
                    )}
                  >
                    <Button size="sm" type="submit" variant="ghost">
                      Mark read
                    </Button>
                  </form>
                ) : null}
              </div>
            </article>
          ))}
        </div>
      ) : (
        <div className="rounded-[12px] border border-dashed border-stone-300 p-10 text-center">
          <h2 className="font-semibold">You’re all caught up</h2>
          <p className="mt-2 text-sm text-stone-600">
            Application and conversation updates will appear here.
          </p>
        </div>
      )}
    </>
  );
}

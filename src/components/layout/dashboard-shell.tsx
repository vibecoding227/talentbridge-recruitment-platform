import {
  BarChart3,
  Bell,
  Bookmark,
  BriefcaseBusiness,
  FileText,
  LayoutDashboard,
  MessageSquare,
  Settings,
  UserRound,
} from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";

import { signOutAction } from "@/app/actions/auth";
import { Logo } from "@/components/brand/logo";
import { Button } from "@/components/ui/button";
import type { AccountRole } from "@/lib/auth/dal";

export function DashboardShell({
  role,
  fullName,
  unreadCounts = { messages: 0, notifications: 0 },
  children,
}: {
  role: AccountRole | "admin";
  fullName: string;
  unreadCounts?: { messages: number; notifications: number };
  children: ReactNode;
}) {
  const root = `/${role}`;
  const links =
    role === "candidate"
      ? [
          [LayoutDashboard, "Overview", `${root}/dashboard`],
          [UserRound, "Profile", `${root}/profile`],
          [FileText, "CV", `${root}/cv`],
          [Bookmark, "Saved jobs", `${root}/saved-jobs`],
          [BriefcaseBusiness, "Applications", `${root}/applications`],
          [MessageSquare, "Messages", `${root}/messages`],
          [Bell, "Notifications", `${root}/notifications`],
          [Settings, "Settings", `${root}/settings`],
        ]
      : role === "employer"
        ? [
            [LayoutDashboard, "Overview", `${root}/dashboard`],
            [BriefcaseBusiness, "Jobs", `${root}/jobs`],
            [UserRound, "Company", `${root}/company`],
            [BarChart3, "Analytics", `${root}/analytics`],
            [MessageSquare, "Messages", `${root}/messages`],
            [Bell, "Notifications", `${root}/notifications`],
            [Settings, "Settings", `${root}/settings`],
          ]
        : [
            [LayoutDashboard, "Metrics", "/admin/dashboard"],
            [BriefcaseBusiness, "Pending jobs", "/admin/jobs"],
            [UserRound, "Users", "/admin/users"],
            [Bell, "Reports", "/admin/reports"],
            [MessageSquare, "Activity", "/admin/activity"],
          ];

  return (
    <div className="min-h-screen bg-[#f7f5f0] lg:grid lg:grid-cols-[250px_1fr]">
      <aside className="border-r border-stone-200 bg-[#fffdf9] p-5 lg:min-h-screen">
        <Logo />
        <nav
          aria-label={`${role} navigation`}
          className="mt-8 grid grid-cols-3 gap-1 lg:grid-cols-1"
        >
          {links.map(([Icon, label, href]) => (
            <Link
              className="flex min-h-11 items-center gap-3 rounded-[10px] px-3 text-sm font-medium text-stone-600 hover:bg-stone-100 hover:text-stone-950"
              href={href as string}
              key={href as string}
            >
              <Icon aria-hidden="true" className="size-4" />
              <span>{label as string}</span>
              {((href as string).endsWith("/messages")
                ? unreadCounts.messages
                : (href as string).endsWith("/notifications")
                  ? unreadCounts.notifications
                  : 0) > 0 ? (
                <span className="ml-auto grid min-w-5 place-items-center rounded-full bg-teal-800 px-1.5 py-0.5 text-[10px] font-bold text-white">
                  {(href as string).endsWith("/messages")
                    ? unreadCounts.messages
                    : unreadCounts.notifications}
                </span>
              ) : null}
            </Link>
          ))}
        </nav>
        <div className="mt-8 border-t border-stone-200 pt-5">
          <p className="truncate text-sm font-semibold">{fullName}</p>
          <p className="mt-1 text-xs text-stone-500 capitalize">
            {role} account
          </p>
          <form action={signOutAction}>
            <Button
              className="mt-4 w-full"
              size="sm"
              type="submit"
              variant="secondary"
            >
              Sign out
            </Button>
          </form>
        </div>
      </aside>
      <main className="min-w-0 p-5 sm:p-8 lg:p-10">{children}</main>
    </div>
  );
}

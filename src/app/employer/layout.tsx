import type { ReactNode } from "react";

import { DashboardShell } from "@/components/layout/dashboard-shell";
import { requireRole } from "@/lib/auth/dal";
import { getUnreadCounts } from "@/lib/messaging/queries";

export const dynamic = "force-dynamic";

export default async function EmployerLayout({
  children,
}: {
  children: ReactNode;
}) {
  const [profile, unreadCounts] = await Promise.all([
    requireRole("employer"),
    getUnreadCounts(),
  ]);
  return (
    <DashboardShell
      fullName={profile.fullName}
      role="employer"
      unreadCounts={unreadCounts}
    >
      {children}
    </DashboardShell>
  );
}

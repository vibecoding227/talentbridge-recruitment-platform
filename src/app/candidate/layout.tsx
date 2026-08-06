import type { ReactNode } from "react";

import { DashboardShell } from "@/components/layout/dashboard-shell";
import { requireRole } from "@/lib/auth/dal";
import { getUnreadCounts } from "@/lib/messaging/queries";

export const dynamic = "force-dynamic";

export default async function CandidateLayout({
  children,
}: {
  children: ReactNode;
}) {
  const [profile, unreadCounts] = await Promise.all([
    requireRole("candidate"),
    getUnreadCounts(),
  ]);
  return (
    <DashboardShell
      fullName={profile.fullName}
      role="candidate"
      unreadCounts={unreadCounts}
    >
      {children}
    </DashboardShell>
  );
}

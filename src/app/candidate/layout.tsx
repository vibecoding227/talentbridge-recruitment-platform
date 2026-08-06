import type { ReactNode } from "react";

import { DashboardShell } from "@/components/layout/dashboard-shell";
import { requireRole } from "@/lib/auth/dal";

export const dynamic = "force-dynamic";

export default async function CandidateLayout({
  children,
}: {
  children: ReactNode;
}) {
  const profile = await requireRole("candidate");
  return (
    <DashboardShell fullName={profile.fullName} role="candidate">
      {children}
    </DashboardShell>
  );
}

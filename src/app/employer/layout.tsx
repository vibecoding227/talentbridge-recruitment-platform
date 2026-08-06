import type { ReactNode } from "react";

import { DashboardShell } from "@/components/layout/dashboard-shell";
import { requireRole } from "@/lib/auth/dal";

export const dynamic = "force-dynamic";

export default async function EmployerLayout({
  children,
}: {
  children: ReactNode;
}) {
  const profile = await requireRole("employer");
  return (
    <DashboardShell fullName={profile.fullName} role="employer">
      {children}
    </DashboardShell>
  );
}

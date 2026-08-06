import {
  BriefcaseBusiness,
  Building2,
  FileWarning,
  UsersRound,
} from "lucide-react";

import { ReadOnlyNotice } from "@/components/admin/read-only-notice";
import { PageHeading } from "@/components/layout/page-heading";
import { getAdminMetrics } from "@/lib/admin/queries";

export default async function AdminDashboardPage() {
  const metrics = await getAdminMetrics();
  const cards = [
    [UsersRound, "Users", metrics.users],
    [Building2, "Companies", metrics.companies],
    [BriefcaseBusiness, "Jobs", metrics.jobs],
    [BriefcaseBusiness, "Applications", metrics.applications],
    [FileWarning, "Pending jobs", metrics.pendingJobs],
    [FileWarning, "Open reports", metrics.openReports],
  ] as const;
  return (
    <>
      <PageHeading
        eyebrow="Platform overview"
        title="Administrator demonstration"
        description="Operational visibility without production moderation controls."
      />
      <ReadOnlyNotice />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {cards.map(([Icon, label, value]) => (
          <article
            className="rounded-[12px] border border-stone-200 bg-white p-5"
            key={label}
          >
            <Icon className="size-5 text-teal-800" />
            <p className="mt-4 text-sm text-stone-500">{label}</p>
            <p className="mt-1 text-3xl font-semibold">{value}</p>
          </article>
        ))}
      </div>
    </>
  );
}

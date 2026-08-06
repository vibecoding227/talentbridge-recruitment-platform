import { DemoResetCard } from "@/components/demo/demo-reset-card";
import { PageHeading } from "@/components/layout/page-heading";
import { requireRole } from "@/lib/auth/dal";

export default async function EmployerSettingsPage() {
  const profile = await requireRole("employer");
  return (
    <>
      <PageHeading
        eyebrow="Account"
        title="Settings"
        description="Review owner-level account settings. Team administration is intentionally outside this release."
      />
      <div className="space-y-5">
        <section className="rounded-[12px] border border-stone-200 bg-white p-6">
          <h2 className="font-semibold">Company access</h2>
          <p className="mt-2 text-sm text-stone-600">
            Single owner · Invitations, recruiter management and team
            administration are not enabled.
          </p>
        </section>
        {profile.isDemo ? <DemoResetCard /> : null}
      </div>
    </>
  );
}

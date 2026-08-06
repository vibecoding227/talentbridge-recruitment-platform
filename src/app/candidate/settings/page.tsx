import { DemoResetCard } from "@/components/demo/demo-reset-card";
import { PageHeading } from "@/components/layout/page-heading";
import { requireRole } from "@/lib/auth/dal";

export default async function CandidateSettingsPage() {
  const profile = await requireRole("candidate");
  return (
    <>
      <PageHeading
        eyebrow="Account"
        title="Settings"
        description="Manage account-level guidance without changing the immutable candidate role."
      />
      <div className="space-y-5">
        <section className="rounded-[12px] border border-stone-200 bg-white p-6">
          <h2 className="font-semibold">Account role</h2>
          <p className="mt-2 text-sm text-stone-600">
            Candidate · Role selection is permanent and cannot be changed
            through browser requests.
          </p>
        </section>
        {profile.isDemo ? <DemoResetCard /> : null}
      </div>
    </>
  );
}

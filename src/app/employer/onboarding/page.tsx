import { PageHeading } from "@/components/layout/page-heading";
import { PlaceholderPanel } from "@/components/layout/placeholder-panel";

export default function EmployerOnboardingPage() {
  return (
    <>
      <PageHeading
        eyebrow="Getting started"
        title="Introduce your company"
        description="Set up one owner-led company workspace before publishing opportunities."
      />
      <PlaceholderPanel title="Company onboarding">
        Your employer role is secured. Company onboarding is implemented in
        Milestone 3.
      </PlaceholderPanel>
    </>
  );
}

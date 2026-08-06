import { PageHeading } from "@/components/layout/page-heading";
import { PlaceholderPanel } from "@/components/layout/placeholder-panel";

export default function CandidateOnboardingPage() {
  return (
    <>
      <PageHeading
        eyebrow="Getting started"
        title="Shape your professional profile"
        description="A focused onboarding flow will collect only the information employers need."
      />
      <PlaceholderPanel title="Candidate onboarding">
        Your account role is secured. Profile onboarding is the next
        implementation milestone.
      </PlaceholderPanel>
    </>
  );
}

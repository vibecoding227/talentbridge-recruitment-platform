import { PageHeading } from "@/components/layout/page-heading";
import { PlaceholderPanel } from "@/components/layout/placeholder-panel";

export default function CandidateDashboardPage() {
  return (
    <>
      <PageHeading
        eyebrow="Candidate workspace"
        title="Make your next move intentional"
        description="Complete your profile, discover relevant opportunities and keep every application clear."
      />
      <PlaceholderPanel title="Your professional foundation">
        Candidate profile, CV and application tools arrive in Milestone 2.
      </PlaceholderPanel>
    </>
  );
}

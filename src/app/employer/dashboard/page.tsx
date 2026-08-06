import { PageHeading } from "@/components/layout/page-heading";
import { PlaceholderPanel } from "@/components/layout/placeholder-panel";

export default function EmployerDashboardPage() {
  return (
    <>
      <PageHeading
        eyebrow="Employer workspace"
        title="Build a thoughtful hiring process"
        description="Create focused opportunities and move strong applicants through a transparent pipeline."
      />
      <PlaceholderPanel title="Your company workspace">
        Company, job and applicant management arrive in the upcoming milestones.
      </PlaceholderPanel>
    </>
  );
}

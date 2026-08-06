import { CandidateProfileForm } from "@/components/candidate/profile-form";
import { PageHeading } from "@/components/layout/page-heading";
import { getCandidateProfilePageData } from "@/lib/candidate/queries";

export const metadata = { title: "Candidate profile" };

export default async function CandidateProfilePage() {
  const data = await getCandidateProfilePageData();
  return (
    <>
      <PageHeading
        eyebrow="Professional profile"
        title="Tell the story behind your experience"
        description="Everything is managed in one place and shared with employers only when you apply."
      />
      <CandidateProfileForm
        defaultValues={data.values}
        skillOptions={data.skillOptions}
      />
    </>
  );
}

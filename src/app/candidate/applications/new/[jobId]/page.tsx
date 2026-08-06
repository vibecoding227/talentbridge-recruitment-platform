import Link from "next/link";

import { ApplicationForm } from "@/components/applications/application-form";
import { PageHeading } from "@/components/layout/page-heading";
import { buttonVariants } from "@/components/ui/button";
import { getApplicationFormData } from "@/lib/applications/queries";
import { cn } from "@/lib/utils";

export default async function NewApplicationPage({
  params,
}: {
  params: Promise<{ jobId: string }>;
}) {
  const { jobId } = await params;
  const data = await getApplicationFormData(jobId);
  const company = data.job.company as unknown as { name: string };
  if (data.existingApplicationId)
    return (
      <>
        <PageHeading
          eyebrow="Application"
          title="You have already applied"
          description="TalentBridge prevents duplicate applications and keeps the original status history intact."
        />
        <Link
          className={cn(buttonVariants())}
          href={`/candidate/applications/${data.existingApplicationId}`}
        >
          View application
        </Link>
      </>
    );
  return (
    <>
      <PageHeading
        eyebrow="Application"
        title={`Apply for ${data.job.title as string}`}
        description="Complete the details, review exactly what will be shared, then confirm final submission."
      />
      <ApplicationForm
        companyName={company.name}
        cvs={
          data.cvs as Array<{
            id: string;
            original_name: string;
            is_default: boolean;
          }>
        }
        jobId={jobId}
        jobTitle={data.job.title as string}
        preview={data.preview}
        questions={data.questions}
      />
    </>
  );
}

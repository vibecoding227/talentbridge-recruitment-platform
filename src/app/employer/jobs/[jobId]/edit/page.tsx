import { JobForm } from "@/components/employer/job-form";
import { PageHeading } from "@/components/layout/page-heading";
import {
  getEmployerJobFormData,
  mapJobFormValues,
} from "@/lib/employer/queries";

export default async function EditEmployerJobPage({
  params,
}: {
  params: Promise<{ jobId: string }>;
}) {
  const { jobId } = await params;
  const { company, job, skills } = await getEmployerJobFormData(jobId);
  return (
    <>
      <PageHeading
        eyebrow={company?.name ?? "Company job"}
        title={`Edit ${String(job?.title ?? "job")}`}
        description="Content changes to a published role return it to pending review."
      />
      <JobForm
        defaultValues={mapJobFormValues(job as Record<string, unknown>)}
        skills={skills as Array<{ id: string; name: string }>}
      />
    </>
  );
}

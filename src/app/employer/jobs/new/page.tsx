import Link from "next/link";

import { JobForm } from "@/components/employer/job-form";
import { PageHeading } from "@/components/layout/page-heading";
import { buttonVariants } from "@/components/ui/button";
import {
  getEmployerJobFormData,
  mapJobFormValues,
} from "@/lib/employer/queries";
import { cn } from "@/lib/utils";

export default async function NewEmployerJobPage() {
  const { company, skills } = await getEmployerJobFormData();
  if (!company)
    return (
      <>
        <PageHeading
          eyebrow="New opportunity"
          title="Create your company first"
          description="Jobs must belong to an owner-controlled company."
        />
        <Link className={cn(buttonVariants())} href="/employer/onboarding">
          Create company
        </Link>
      </>
    );
  return (
    <>
      <PageHeading
        eyebrow={company.name}
        title="Create a new job"
        description="Save a complete draft before submitting it to the read-only moderation queue."
      />
      <JobForm
        defaultValues={mapJobFormValues(null)}
        skills={skills as Array<{ id: string; name: string }>}
      />
    </>
  );
}

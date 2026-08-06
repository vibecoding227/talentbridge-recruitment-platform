import { CompanyForm } from "@/components/employer/company-form";
import { PageHeading } from "@/components/layout/page-heading";
import { getCompanyFormData } from "@/lib/employer/queries";

export default async function EmployerOnboardingPage() {
  const { company, values } = await getCompanyFormData();
  return (
    <>
      <PageHeading
        eyebrow="Getting started"
        title="Introduce your company"
        description="Create the single owner-led workspace used to publish roles and review candidates."
      />
      <CompanyForm defaultValues={values} exists={Boolean(company)} />
    </>
  );
}

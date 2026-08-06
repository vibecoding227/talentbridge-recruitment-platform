import Link from "next/link";

import { CompanyForm } from "@/components/employer/company-form";
import { PageHeading } from "@/components/layout/page-heading";
import { buttonVariants } from "@/components/ui/button";
import { getCompanyFormData } from "@/lib/employer/queries";
import { cn } from "@/lib/utils";

export default async function EmployerCompanyPage() {
  const { company, values } = await getCompanyFormData();
  return (
    <>
      <div className="flex flex-wrap items-start justify-between gap-4">
        <PageHeading
          eyebrow="Company workspace"
          title={company ? "Company profile" : "Create your company"}
          description="Present the organisation clearly while keeping ownership and job controls secure."
        />
        {company?.is_public ? (
          <Link
            className={cn(buttonVariants({ variant: "secondary" }))}
            href={`/companies/${company.slug}`}
          >
            View public page
          </Link>
        ) : null}
      </div>
      <CompanyForm defaultValues={values} exists={Boolean(company)} />
    </>
  );
}

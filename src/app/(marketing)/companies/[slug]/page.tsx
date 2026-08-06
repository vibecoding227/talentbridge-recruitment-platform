import { Building2, ExternalLink, MapPin } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";

import { buttonVariants } from "@/components/ui/button";
import { getPublicCompany } from "@/lib/companies/queries";
import { cn } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function CompanyPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const company = await getPublicCompany(slug);
  if (!company) notFound();
  const jobs =
    (company.jobs as Array<Record<string, unknown>> | undefined) ?? [];
  return (
    <>
      <section className="border-b border-stone-200 py-14 sm:py-20">
        <div className="container-shell">
          <div className="flex flex-col gap-7 sm:flex-row sm:items-start">
            {company.logoUrl ? (
              <Image
                alt={`${String(company.name)} logo`}
                className="size-20 rounded-[12px] border border-stone-200 object-cover"
                height={80}
                src={company.logoUrl as string}
                unoptimized
                width={80}
              />
            ) : (
              <div className="grid size-20 place-items-center rounded-[12px] bg-teal-50">
                <Building2 className="size-9 text-teal-800" />
              </div>
            )}
            <div>
              <p className="text-sm font-bold tracking-[0.16em] text-teal-800 uppercase">
                {String(company.industry)}
              </p>
              <h1 className="editorial-title mt-2 text-4xl font-semibold sm:text-5xl">
                {String(company.name)}
              </h1>
              <p className="mt-4 max-w-2xl text-lg leading-8 text-stone-600">
                {String(company.tagline ?? "")}
              </p>
              <div className="mt-5 flex flex-wrap gap-4 text-sm text-stone-500">
                <span className="flex items-center gap-1.5">
                  <MapPin className="size-4" />{" "}
                  {String(company.city ?? "Europe")},{" "}
                  {String(company.country_code ?? "")}
                </span>
                <span>
                  {String(company.company_size ?? "Team size not shared")}{" "}
                  employees
                </span>
                {company.website_url ? (
                  <a
                    className="flex items-center gap-1.5 text-blue-700"
                    href={String(company.website_url)}
                    rel="noreferrer"
                    target="_blank"
                  >
                    <ExternalLink className="size-4" /> Website
                  </a>
                ) : null}
              </div>
            </div>
          </div>
        </div>
      </section>
      <section className="py-14">
        <div className="container-shell grid gap-12 lg:grid-cols-[1fr_380px]">
          <article>
            <h2 className="text-2xl font-semibold">
              About {String(company.name)}
            </h2>
            <p className="mt-5 leading-8 whitespace-pre-line text-stone-600">
              {String(company.description ?? "")}
            </p>
          </article>
          <aside>
            <h2 className="text-xl font-semibold">Open roles</h2>
            <div className="mt-4 space-y-3">
              {jobs.length ? (
                jobs.map((job) => (
                  <Link
                    className="block rounded-[10px] border border-stone-200 bg-white p-4 hover:border-teal-700"
                    href={`/jobs/${String(job.slug)}`}
                    key={String(job.id)}
                  >
                    <h3 className="font-semibold">{String(job.title)}</h3>
                    <p className="mt-1 text-sm text-stone-500">
                      {String(job.work_mode).replaceAll("_", " ")} ·{" "}
                      {String(job.employment_type).replaceAll("_", " ")}
                    </p>
                  </Link>
                ))
              ) : (
                <p className="rounded-[10px] border border-dashed border-stone-300 p-5 text-sm text-stone-600">
                  No approved open roles today.
                </p>
              )}
            </div>
            <Link
              className={cn(
                buttonVariants({ variant: "secondary" }),
                "mt-5 w-full",
              )}
              href={`/jobs?company=${String(company.slug)}`}
            >
              Search this company’s jobs
            </Link>
          </aside>
        </div>
      </section>
    </>
  );
}

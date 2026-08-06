import { Building2, MapPin } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

import { getPublicCompanies } from "@/lib/companies/queries";

export const dynamic = "force-dynamic";

export default async function CompaniesPage() {
  const companies = await getPublicCompanies();
  return (
    <section className="py-14 sm:py-20">
      <div className="container-shell">
        <p className="text-sm font-bold tracking-[0.16em] text-teal-800 uppercase">
          Company directory
        </p>
        <h1 className="editorial-title mt-3 max-w-3xl text-4xl font-semibold sm:text-5xl">
          Meet thoughtful teams building across Europe.
        </h1>
        <p className="mt-5 max-w-2xl text-lg leading-8 text-stone-600">
          Browse public company profiles and the approved opportunities they are
          actively hiring for.
        </p>
        {companies.length ? (
          <div className="mt-10 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {companies.map((company) => (
              <Link
                className="group rounded-[12px] border border-stone-200 bg-[#fffdf9] p-6 shadow-sm transition hover:-translate-y-0.5 hover:border-stone-300"
                href={`/companies/${company.slug}`}
                key={company.id as string}
              >
                {company.logoUrl ? (
                  <Image
                    alt={`${company.name} logo`}
                    className="size-12 rounded-[10px] border border-stone-200 object-cover"
                    height={48}
                    src={company.logoUrl}
                    unoptimized
                    width={48}
                  />
                ) : (
                  <div className="grid size-12 place-items-center rounded-[10px] bg-teal-50">
                    <Building2 className="size-6 text-teal-800" />
                  </div>
                )}
                <h2 className="mt-5 text-lg font-semibold group-hover:text-teal-900">
                  {company.name}
                </h2>
                <p className="mt-2 min-h-12 text-sm leading-6 text-stone-600">
                  {company.tagline || `A ${company.industry} company.`}
                </p>
                <div className="mt-5 flex items-center gap-2 text-xs text-stone-500">
                  <MapPin className="size-3.5" />{" "}
                  {company.city ? `${company.city}, ` : ""}
                  {company.country_code}
                </div>
              </Link>
            ))}
          </div>
        ) : (
          <div className="mt-10 rounded-[12px] border border-dashed border-stone-300 p-10 text-center">
            <h2 className="font-semibold">No public companies yet</h2>
            <p className="mt-2 text-sm text-stone-600">
              Approved company profiles will appear here.
            </p>
          </div>
        )}
      </div>
    </section>
  );
}

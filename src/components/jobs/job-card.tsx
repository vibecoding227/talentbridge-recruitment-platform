import { ArrowUpRight, Building2, Clock3, MapPin } from "lucide-react";
import Link from "next/link";

import { SaveJobButton } from "@/components/jobs/save-job-button";
import type { JobListItem } from "@/lib/jobs/queries";

const label = (value: string) =>
  value.replaceAll("_", " ").replace(/\b\w/g, (letter) => letter.toUpperCase());

export function JobCard({
  job,
  saved,
  showSave = false,
}: {
  job: JobListItem;
  saved?: boolean;
  showSave?: boolean;
}) {
  const location =
    job.workMode === "remote"
      ? "Remote — Europe"
      : [job.city, job.countryCode].filter(Boolean).join(", ");
  const salary =
    job.salaryVisible && job.salaryMin && job.salaryMax && job.salaryCurrency
      ? new Intl.NumberFormat("en", {
          style: "currency",
          currency: job.salaryCurrency,
          maximumFractionDigits: 0,
        }).format(job.salaryMin) +
        "–" +
        new Intl.NumberFormat("en", {
          style: "currency",
          currency: job.salaryCurrency,
          maximumFractionDigits: 0,
        }).format(job.salaryMax)
      : "Salary shared during process";

  return (
    <article className="group rounded-[12px] border border-stone-200 bg-[#fffdf9] p-5 shadow-[0_8px_25px_rgba(41,37,36,.035)] transition hover:-translate-y-0.5 hover:border-stone-300 hover:shadow-[0_14px_35px_rgba(41,37,36,.07)] sm:p-6">
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <Link
            className="inline-flex items-center gap-2 text-xl font-semibold text-stone-950 hover:text-teal-800"
            href={`/jobs/${job.slug}`}
          >
            {job.title}
            <ArrowUpRight className="size-4 opacity-0 transition group-hover:opacity-100" />
          </Link>
          <Link
            className="mt-2 flex items-center gap-2 text-sm font-medium text-stone-600 hover:text-blue-700"
            href={`/companies/${job.companySlug}`}
          >
            <Building2 className="size-4" /> {job.companyName}
          </Link>
        </div>
        {showSave ? (
          <SaveJobButton compact initialSaved={Boolean(saved)} jobId={job.id} />
        ) : (
          <span className="rounded-full bg-teal-50 px-2.5 py-1 text-xs font-semibold text-teal-800">
            {label(job.workMode)}
          </span>
        )}
      </div>
      <p className="mt-5 line-clamp-2 text-sm leading-6 text-stone-600">
        {job.summary}
      </p>
      <div className="mt-5 flex flex-wrap gap-x-5 gap-y-2 text-xs font-medium text-stone-500">
        <span className="flex items-center gap-1.5">
          <MapPin className="size-3.5" />
          {location}
        </span>
        <span className="flex items-center gap-1.5">
          <Clock3 className="size-3.5" />
          {label(job.employmentType)}
        </span>
        <span>{salary}</span>
      </div>
    </article>
  );
}

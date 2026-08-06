import { SlidersHorizontal } from "lucide-react";
import Link from "next/link";

import { JobCard } from "@/components/jobs/job-card";
import { JobFilterForm } from "@/components/jobs/job-filter-form";
import { Select } from "@/components/ui/select";
import { getCurrentProfile } from "@/lib/auth/dal";
import {
  jobFiltersToSearchParams,
  parseJobFilters,
  type RawJobSearchParams,
} from "@/lib/jobs/filters";
import { getJobFilterOptions, searchJobs } from "@/lib/jobs/queries";
import { createClient } from "@/lib/supabase/server";

export const metadata = {
  title: "Find jobs across Europe",
  description: "Search focused opportunities from modern European companies.",
};
export const dynamic = "force-dynamic";

export default async function JobsPage({
  searchParams,
}: {
  searchParams: Promise<RawJobSearchParams>;
}) {
  const filters = parseJobFilters(await searchParams);
  const [{ jobs, total }, options, profile] = await Promise.all([
    searchJobs(filters),
    getJobFilterOptions(),
    getCurrentProfile(),
  ]);
  let savedIds = new Set<string>();
  if (profile?.accountRole === "candidate" && jobs.length) {
    const supabase = await createClient();
    const { data } = await supabase
      .from("saved_jobs")
      .select("job_id")
      .eq("candidate_id", profile.userId)
      .in(
        "job_id",
        jobs.map((job) => job.id),
      );
    savedIds = new Set((data ?? []).map((item) => item.job_id as string));
  }
  const pageCount = Math.max(1, Math.ceil(total / 12));
  const activeCount =
    filters.workModes.length +
    filters.employmentTypes.length +
    filters.experienceLevels.length +
    filters.industries.length +
    filters.skills.length +
    [
      filters.q,
      filters.location,
      filters.salaryMin,
      filters.postedWithin,
      filters.company,
    ].filter(Boolean).length;

  return (
    <section className="py-12 sm:py-16">
      <div className="container-shell">
        <div className="max-w-3xl">
          <p className="text-sm font-bold tracking-[0.18em] text-teal-800 uppercase">
            European opportunities
          </p>
          <h1 className="editorial-title mt-3 text-4xl font-semibold sm:text-5xl">
            Find work worth moving toward
          </h1>
          <p className="mt-4 text-lg leading-8 text-stone-600">
            Search focused roles from thoughtful companies, with filters that
            stay shareable in the URL.
          </p>
        </div>
        <details className="mt-8 lg:hidden">
          <summary className="flex cursor-pointer items-center gap-2 rounded-[10px] border border-stone-300 bg-white p-3 text-sm font-semibold">
            <SlidersHorizontal className="size-4" /> Filters{" "}
            {activeCount ? `(${activeCount})` : ""}
          </summary>
          <div className="mt-3">
            <JobFilterForm filters={filters} options={options} />
          </div>
        </details>
        <div className="mt-10 grid gap-8 lg:grid-cols-[280px_1fr]">
          <aside className="hidden lg:block">
            <JobFilterForm filters={filters} options={options} />
          </aside>
          <div>
            <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-sm text-stone-600">
                <strong className="text-stone-950">{total}</strong>{" "}
                opportunities found
              </p>
              <form action="/jobs" className="flex items-center gap-2 text-sm">
                <span>Sort</span>
                {Array.from(jobFiltersToSearchParams(filters))
                  .filter(([key]) => key !== "sort" && key !== "page")
                  .map(([key, value], index) => (
                    <input
                      key={`${key}-${index}`}
                      name={key}
                      type="hidden"
                      value={value}
                    />
                  ))}
                <Select
                  className="min-h-9 w-auto"
                  defaultValue={filters.sort}
                  name="sort"
                >
                  <option value="newest">Newest</option>
                  <option value="relevance">Relevance</option>
                  <option value="salary">Salary</option>
                </Select>
                <button className="sr-only" type="submit">
                  Apply sort
                </button>
              </form>
            </div>
            {activeCount ? (
              <div className="mb-5 flex flex-wrap items-center gap-2">
                <span className="text-xs font-semibold text-stone-500">
                  Active filters
                </span>
                {filters.q ? (
                  <span className="rounded-full bg-stone-200 px-3 py-1 text-xs">
                    “{filters.q}”
                  </span>
                ) : null}
                {filters.location ? (
                  <span className="rounded-full bg-stone-200 px-3 py-1 text-xs">
                    {filters.location}
                  </span>
                ) : null}
                {[
                  ...filters.workModes,
                  ...filters.employmentTypes,
                  ...filters.experienceLevels,
                  ...filters.industries,
                  ...filters.skills,
                ].map((item) => (
                  <span
                    className="rounded-full bg-stone-200 px-3 py-1 text-xs"
                    key={item}
                  >
                    {item.replaceAll("_", " ")}
                  </span>
                ))}
                <Link
                  className="text-xs font-semibold text-blue-700 hover:underline"
                  href="/jobs"
                >
                  Clear all
                </Link>
              </div>
            ) : null}
            <div className="space-y-4">
              {jobs.length ? (
                jobs.map((job) => (
                  <JobCard
                    job={job}
                    key={job.id}
                    saved={savedIds.has(job.id)}
                    showSave={profile?.accountRole === "candidate"}
                  />
                ))
              ) : (
                <div className="rounded-[12px] border border-dashed border-stone-300 bg-[#fffdf9] p-12 text-center">
                  <h2 className="text-lg font-semibold">
                    No roles match these filters
                  </h2>
                  <p className="mt-2 text-sm text-stone-600">
                    Remove one or two filters and try again.
                  </p>
                  <Link
                    className="mt-4 inline-block text-sm font-semibold text-blue-700"
                    href="/jobs"
                  >
                    Reset search
                  </Link>
                </div>
              )}
            </div>
            {pageCount > 1 ? (
              <nav
                aria-label="Job result pages"
                className="mt-8 flex flex-wrap gap-2"
              >
                {Array.from({ length: pageCount }, (_, index) => index + 1).map(
                  (page) => (
                    <Link
                      aria-current={page === filters.page ? "page" : undefined}
                      className={
                        page === filters.page
                          ? "grid size-10 place-items-center rounded-[10px] bg-teal-800 text-sm font-semibold text-white"
                          : "grid size-10 place-items-center rounded-[10px] border border-stone-300 bg-white text-sm font-semibold"
                      }
                      href={`/jobs?${jobFiltersToSearchParams(filters, { page }).toString()}`}
                      key={page}
                    >
                      {page}
                    </Link>
                  ),
                )}
              </nav>
            ) : null}
          </div>
        </div>
      </div>
    </section>
  );
}

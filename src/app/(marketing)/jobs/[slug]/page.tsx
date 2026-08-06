import {
  ArrowLeft,
  BriefcaseBusiness,
  CheckCircle2,
  MapPin,
} from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";

import { SaveJobButton } from "@/components/jobs/save-job-button";
import { buttonVariants } from "@/components/ui/button";
import { getCurrentProfile } from "@/lib/auth/dal";
import { getJobBySlug } from "@/lib/jobs/queries";
import { createClient } from "@/lib/supabase/server";
import { cn } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function JobDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [job, profile] = await Promise.all([
    getJobBySlug(slug),
    getCurrentProfile(),
  ]);
  if (!job) notFound();
  const company = job.company as {
    id: string;
    name: string;
    slug: string;
    tagline: string;
    city: string;
    country_code: string;
  };
  let saved = false;
  if (profile?.accountRole === "candidate") {
    const supabase = await createClient();
    const { data } = await supabase
      .from("saved_jobs")
      .select("job_id")
      .eq("candidate_id", profile.userId)
      .eq("job_id", job.id as string)
      .maybeSingle();
    saved = Boolean(data);
  }
  const applyHref =
    profile?.accountRole === "candidate"
      ? `/candidate/applications/new/${job.id as string}`
      : `/sign-in?next=${encodeURIComponent(`/candidate/applications/new/${job.id as string}`)}`;

  return (
    <section className="py-12 sm:py-16">
      <div className="container-shell">
        <Link
          className="inline-flex items-center gap-2 text-sm font-semibold text-stone-600 hover:text-stone-950"
          href="/jobs"
        >
          <ArrowLeft className="size-4" /> Back to jobs
        </Link>
        <div className="mt-7 grid gap-10 lg:grid-cols-[1fr_320px]">
          <article>
            <p className="text-sm font-bold tracking-[0.15em] text-teal-800 uppercase">
              {String(job.industry)}
            </p>
            <h1 className="editorial-title mt-3 text-4xl font-semibold sm:text-5xl">
              {String(job.title)}
            </h1>
            <Link
              className="mt-4 inline-flex items-center gap-2 text-base font-semibold text-blue-700"
              href={`/companies/${company.slug}`}
            >
              <BriefcaseBusiness className="size-4" /> {company.name}
            </Link>
            <div className="mt-6 flex flex-wrap gap-3 text-sm text-stone-600">
              <span className="flex items-center gap-1.5">
                <MapPin className="size-4" />
                {job.work_mode === "remote"
                  ? "Remote — Europe"
                  : `${job.city}, ${job.country_code}`}
              </span>
              <span>{String(job.employment_type).replaceAll("_", " ")}</span>
              <span>{String(job.experience_level)} level</span>
            </div>
            <p className="mt-8 text-lg leading-8 text-stone-700">
              {String(job.summary)}
            </p>
            <div className="mt-10 space-y-9">
              <div>
                <h2 className="text-xl font-semibold">About the role</h2>
                <p className="mt-4 leading-7 whitespace-pre-line text-stone-600">
                  {String(job.description)}
                </p>
              </div>
              <div>
                <h2 className="text-xl font-semibold">What you’ll do</h2>
                <ul className="mt-4 space-y-3">
                  {(job.responsibilities as string[]).map((item) => (
                    <li className="flex gap-3 text-stone-600" key={item}>
                      <CheckCircle2 className="mt-1 size-4 shrink-0 text-teal-700" />
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
              <div>
                <h2 className="text-xl font-semibold">
                  What helps you succeed
                </h2>
                <ul className="mt-4 space-y-3">
                  {(job.requirements as string[]).map((item) => (
                    <li className="flex gap-3 text-stone-600" key={item}>
                      <CheckCircle2 className="mt-1 size-4 shrink-0 text-teal-700" />
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </article>
          <aside>
            <div className="sticky top-24 rounded-[12px] border border-stone-200 bg-[#fffdf9] p-6 shadow-sm">
              <p className="text-sm font-semibold text-stone-500">
                Annual salary
              </p>
              <p className="mt-2 text-xl font-semibold">
                {job.salary_visible && job.salary_min && job.salary_max
                  ? `${Number(job.salary_min).toLocaleString("en")}–${Number(job.salary_max).toLocaleString("en")} ${String(job.salary_currency)}`
                  : "Shared during process"}
              </p>
              <Link
                className={cn(buttonVariants({ size: "lg" }), "mt-6 w-full")}
                href={applyHref}
              >
                Apply for this role
              </Link>
              {profile?.accountRole === "candidate" ? (
                <div className="mt-3">
                  <SaveJobButton
                    initialSaved={saved}
                    jobId={job.id as string}
                  />
                </div>
              ) : null}
              <p className="mt-5 text-xs leading-5 text-stone-500">
                Your profile and selected CV are shared only after you review
                and confirm the application.
              </p>
            </div>
          </aside>
        </div>
      </div>
    </section>
  );
}

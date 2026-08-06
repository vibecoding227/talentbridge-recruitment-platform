import { Bookmark, BriefcaseBusiness, FileText, UserRound } from "lucide-react";
import Link from "next/link";

import { PageHeading } from "@/components/layout/page-heading";
import { buttonVariants } from "@/components/ui/button";
import { requireRole } from "@/lib/auth/dal";
import { createClient } from "@/lib/supabase/server";
import { cn } from "@/lib/utils";

export default async function CandidateDashboardPage() {
  const profile = await requireRole("candidate");
  const supabase = await createClient();
  const [candidate, applications, saved, documents, recent] = await Promise.all(
    [
      supabase
        .from("candidate_profiles")
        .select("headline, professional_summary")
        .eq("user_id", profile.userId)
        .single(),
      supabase
        .from("applications")
        .select("id", { count: "exact", head: true })
        .eq("candidate_id", profile.userId),
      supabase
        .from("saved_jobs")
        .select("job_id", { count: "exact", head: true })
        .eq("candidate_id", profile.userId),
      supabase
        .from("uploaded_documents")
        .select("id", { count: "exact", head: true })
        .eq("owner_id", profile.userId),
      supabase
        .from("applications")
        .select("id, current_stage, job:jobs(title)")
        .eq("candidate_id", profile.userId)
        .order("submitted_at", { ascending: false })
        .limit(3),
    ],
  );
  const metrics = [
    [BriefcaseBusiness, "Applications", applications.count ?? 0],
    [Bookmark, "Saved jobs", saved.count ?? 0],
    [FileText, "CVs", documents.count ?? 0],
  ] as const;
  const complete = Boolean(
    candidate.data?.headline && candidate.data?.professional_summary,
  );
  return (
    <>
      <PageHeading
        eyebrow="Candidate workspace"
        title={`Welcome back, ${profile.fullName.split(" ")[0]}`}
        description="Keep your professional profile current and follow every opportunity from one clear workspace."
      />
      <div className="grid gap-4 sm:grid-cols-3">
        {metrics.map(([Icon, label, value]) => (
          <article
            className="rounded-[12px] border border-stone-200 bg-white p-5"
            key={label}
          >
            <Icon className="size-5 text-teal-800" />
            <p className="mt-4 text-sm text-stone-500">{label}</p>
            <p className="mt-1 text-3xl font-semibold">{value}</p>
          </article>
        ))}
      </div>
      <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_340px]">
        <section className="rounded-[12px] border border-stone-200 bg-white p-6">
          <h2 className="text-lg font-semibold">Recent applications</h2>
          <div className="mt-4 space-y-3">
            {recent.data?.length ? (
              recent.data.map((application) => {
                const job = application.job as unknown as { title: string };
                return (
                  <Link
                    className="flex items-center justify-between rounded-[10px] border border-stone-200 p-4 hover:border-teal-700"
                    href={`/candidate/applications/${application.id}`}
                    key={application.id as string}
                  >
                    <span className="font-medium">{job.title}</span>
                    <span className="text-xs font-semibold text-stone-500 capitalize">
                      {String(application.current_stage)}
                    </span>
                  </Link>
                );
              })
            ) : (
              <p className="text-sm text-stone-500">
                No applications yet. Your first reviewed submission will appear
                here.
              </p>
            )}
          </div>
          <Link
            className={cn(buttonVariants({ variant: "secondary" }), "mt-5")}
            href="/candidate/applications"
          >
            View all applications
          </Link>
        </section>
        <aside
          className={
            complete
              ? "rounded-[12px] border border-teal-200 bg-teal-50 p-6"
              : "rounded-[12px] border border-amber-200 bg-amber-50 p-6"
          }
        >
          <UserRound className="size-6 text-teal-800" />
          <h2 className="mt-4 font-semibold">
            {complete
              ? "Profile foundation complete"
              : "Strengthen your profile"}
          </h2>
          <p className="mt-2 text-sm leading-6 text-stone-600">
            {complete
              ? "Keep experience, skills and preferences current before your next application."
              : "Add a headline and professional summary before applying."}
          </p>
          <Link
            className={cn(buttonVariants(), "mt-5 w-full")}
            href="/candidate/profile"
          >
            Edit profile
          </Link>
        </aside>
      </div>
    </>
  );
}

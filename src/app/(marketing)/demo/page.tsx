import { Building2, ShieldCheck, UserRound } from "lucide-react";

import { demoSignInAction } from "@/app/actions/demo";
import { Button } from "@/components/ui/button";

const accounts = [
  [
    "candidate",
    UserRound,
    "Candidate",
    "Edit a professional profile, manage a private CV, discover jobs and follow applications.",
  ],
  [
    "employer",
    Building2,
    "Employer",
    "Manage a company, publish jobs, review applicants and explore hiring analytics.",
  ],
  [
    "admin",
    ShieldCheck,
    "Read-only administrator",
    "Inspect metrics, pending jobs, users, reports and activity without moderation controls.",
  ],
] as const;

export default async function DemoPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const { error } = await searchParams;
  return (
    <section className="py-16 sm:py-24">
      <div className="container-shell">
        <div className="max-w-3xl">
          <p className="text-sm font-bold tracking-[0.17em] text-teal-800 uppercase">
            Safe demonstration
          </p>
          <h1 className="editorial-title mt-3 text-4xl font-semibold sm:text-5xl">
            Explore TalentBridge from every perspective.
          </h1>
          <p className="mt-6 text-lg leading-8 text-stone-600">
            Choose a server-authenticated demonstration account. Credentials
            remain in protected environment variables and never enter the page
            or client bundle.
          </p>
        </div>
        {error ? (
          <p
            className="mt-6 rounded-[10px] border border-red-200 bg-red-50 p-4 text-sm text-red-800"
            role="alert"
          >
            {error === "unavailable"
              ? "Demo accounts are not configured in this environment yet."
              : "Demo sign-in is temporarily unavailable."}
          </p>
        ) : null}
        <div className="mt-10 grid gap-4 lg:grid-cols-3">
          {accounts.map(([role, Icon, title, description]) => (
            <article
              className="flex flex-col rounded-[12px] border border-stone-200 bg-white p-6"
              key={role}
            >
              <div className="grid size-11 place-items-center rounded-[10px] bg-teal-50">
                <Icon className="size-5 text-teal-800" />
              </div>
              <h2 className="mt-5 text-xl font-semibold">{title}</h2>
              <p className="mt-3 flex-1 text-sm leading-6 text-stone-600">
                {description}
              </p>
              <form action={demoSignInAction} className="mt-6">
                <input name="role" type="hidden" value={role} />
                <Button
                  className="w-full"
                  type="submit"
                  variant={role === "candidate" ? "primary" : "secondary"}
                >
                  Explore as {title.toLowerCase()}
                </Button>
              </form>
            </article>
          ))}
        </div>
        <p className="mt-6 text-sm text-stone-500">
          Use fictional information only. Shared demo data can be reset and
          should never contain confidential documents.
        </p>
      </div>
    </section>
  );
}

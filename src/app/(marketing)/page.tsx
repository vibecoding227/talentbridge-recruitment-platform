import {
  ArrowRight,
  BriefcaseBusiness,
  CheckCircle2,
  Search,
  UsersRound,
} from "lucide-react";
import Link from "next/link";

import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const proof = [
  [
    BriefcaseBusiness,
    "Curated opportunities",
    "Search focused roles from modern European teams.",
  ],
  [
    UsersRound,
    "Human-first hiring",
    "Profiles, applications and conversations stay clear and practical.",
  ],
  [
    CheckCircle2,
    "Private by design",
    "Candidate documents are shared only with authorised employers.",
  ],
] as const;

export default function HomePage() {
  return (
    <>
      <section className="overflow-hidden border-b border-stone-200 py-20 sm:py-28">
        <div className="container-shell grid items-center gap-14 lg:grid-cols-[1.08fr_.92fr]">
          <div>
            <p className="mb-5 text-sm font-bold tracking-[0.18em] text-teal-800 uppercase">
              Careers move better together
            </p>
            <h1 className="editorial-title max-w-3xl text-5xl leading-[1.02] font-semibold text-stone-950 sm:text-6xl lg:text-7xl">
              The right opportunity starts with the right match.
            </h1>
            <p className="mt-7 max-w-2xl text-lg leading-8 text-stone-600 sm:text-xl">
              TalentBridge connects ambitious professionals with thoughtful
              companies across Europe—without the noise.
            </p>
            <div className="mt-9 flex flex-col gap-3 sm:flex-row">
              <Link className={cn(buttonVariants({ size: "lg" }))} href="/jobs">
                Explore open roles{" "}
                <ArrowRight aria-hidden="true" className="size-4" />
              </Link>
              <Link
                className={cn(
                  buttonVariants({ variant: "secondary", size: "lg" }),
                )}
                href="/sign-up?role=employer"
              >
                Hire exceptional people
              </Link>
            </div>
          </div>
          <div className="relative rounded-[12px] border border-stone-200 bg-[#fffdf9] p-5 shadow-[0_24px_70px_rgba(41,37,36,.08)] sm:p-7">
            <div className="flex items-center gap-3 rounded-[10px] border border-stone-200 bg-white px-4 py-3.5">
              <Search aria-hidden="true" className="size-5 text-teal-800" />
              <span className="text-sm text-stone-500">
                Product designer in Amsterdam
              </span>
            </div>
            <div className="mt-5 space-y-3">
              {[
                [
                  "Senior Product Designer",
                  "Northstar Labs · Amsterdam",
                  "€75k–€92k",
                ],
                [
                  "Frontend Engineer",
                  "Mosaic Works · Remote Europe",
                  "€68k–€86k",
                ],
                [
                  "People Operations Lead",
                  "Harbor & Pine · Copenhagen",
                  "€70k–€84k",
                ],
              ].map(([role, company, salary], index) => (
                <article
                  className="rounded-[10px] border border-stone-200 bg-[#faf9f6] p-4"
                  key={role}
                >
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <p className="font-semibold text-stone-950">{role}</p>
                      <p className="mt-1 text-sm text-stone-500">{company}</p>
                    </div>
                    <span className="rounded-full bg-teal-50 px-2.5 py-1 text-xs font-semibold text-teal-800">
                      {index === 1 ? "Remote" : "Hybrid"}
                    </span>
                  </div>
                  <p className="mt-4 text-sm font-medium text-stone-700">
                    {salary}
                  </p>
                </article>
              ))}
            </div>
          </div>
        </div>
      </section>
      <section className="py-18 sm:py-24">
        <div className="container-shell">
          <div className="max-w-2xl">
            <p className="text-sm font-bold tracking-[0.16em] text-teal-800 uppercase">
              Built for serious progress
            </p>
            <h2 className="editorial-title mt-3 text-3xl font-semibold sm:text-4xl">
              Everything essential. Nothing performative.
            </h2>
          </div>
          <div className="mt-10 grid gap-4 md:grid-cols-3">
            {proof.map(([Icon, title, body]) => (
              <article className="border-t border-stone-300 py-6" key={title}>
                <Icon aria-hidden="true" className="size-6 text-teal-800" />
                <h3 className="mt-5 text-lg font-semibold">{title}</h3>
                <p className="mt-2 text-sm leading-6 text-stone-600">{body}</p>
              </article>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}

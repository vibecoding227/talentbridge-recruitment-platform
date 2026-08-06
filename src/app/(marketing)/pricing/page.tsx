import { Check } from "lucide-react";
import Link from "next/link";

import { EditorialPage } from "@/components/marketing/editorial-page";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export default function PricingPage() {
  return (
    <EditorialPage
      eyebrow="Simple access"
      title="Explore the complete marketplace without payment setup."
      intro="TalentBridge’s first release focuses on product depth, privacy and hiring workflows. Billing is intentionally outside the portfolio release."
    >
      <div className="grid gap-4 sm:grid-cols-2">
        {[
          [
            "Candidates",
            [
              "Professional profile",
              "Private CV management",
              "Applications and messaging",
            ],
          ],
          [
            "Employers",
            [
              "Company and job management",
              "Applicant pipeline",
              "Hiring analytics",
            ],
          ],
        ].map(([name, features]) => (
          <article
            className="rounded-[12px] border border-stone-200 bg-white p-6"
            key={name as string}
          >
            <h2 className="text-xl font-semibold text-stone-950">
              {name as string}
            </h2>
            <p className="mt-2 text-3xl font-semibold text-teal-900">
              Demo access
            </p>
            <ul className="mt-6 space-y-3">
              {(features as string[]).map((feature) => (
                <li className="flex gap-2 text-sm" key={feature}>
                  <Check className="mt-0.5 size-4 text-teal-700" />
                  {feature}
                </li>
              ))}
            </ul>
            <Link
              className={cn(
                buttonVariants({
                  variant: name === "Candidates" ? "primary" : "secondary",
                }),
                "mt-7 w-full",
              )}
              href={
                name === "Candidates" ? "/sign-up" : "/sign-up?role=employer"
              }
            >
              Get started
            </Link>
          </article>
        ))}
      </div>
    </EditorialPage>
  );
}

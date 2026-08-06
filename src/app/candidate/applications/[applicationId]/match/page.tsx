import {
  AlertTriangle,
  CheckCircle2,
  Lightbulb,
  Target,
  XCircle,
} from "lucide-react";

import { PageHeading } from "@/components/layout/page-heading";
import { getApplicationMatch } from "@/lib/match/queries";

export default async function ApplicationMatchPage({
  params,
}: {
  params: Promise<{ applicationId: string }>;
}) {
  const { applicationId } = await params;
  const { title, result } = await getApplicationMatch(applicationId);
  return (
    <>
      <PageHeading
        eyebrow="Candidate-only guidance"
        title={`Application match · ${result.score}/100`}
        description={`A deterministic analysis of your submitted profile against ${title}. This score is guidance, not a hiring decision.`}
      />
      <div className="rounded-[12px] border border-teal-200 bg-teal-50 p-5">
        <div className="flex items-start gap-3">
          <AlertTriangle className="mt-0.5 size-5 shrink-0 text-teal-800" />
          <p className="text-sm leading-6 text-teal-950">
            <strong>Important:</strong> TalentBridge does not show this score to
            employers and never uses it to reject candidates. Human context can
            differ from structured profile data.
          </p>
        </div>
        {result.confidenceWarning ? (
          <p className="mt-3 text-sm font-medium text-amber-800">
            {result.confidenceWarning}
          </p>
        ) : null}
      </div>
      <div className="mt-6 grid gap-4 sm:grid-cols-4">
        {Object.entries(result.breakdown).map(([label, score]) => (
          <article
            className="rounded-[12px] border border-stone-200 bg-white p-5"
            key={label}
          >
            <p className="text-xs font-semibold tracking-wide text-stone-500 uppercase">
              {label.replace(/([A-Z])/g, " $1")}
            </p>
            <p className="mt-2 text-2xl font-semibold">{score}</p>
            <p className="text-xs text-stone-400">
              of{" "}
              {label === "skills"
                ? 45
                : label === "experience"
                  ? 20
                  : label === "keywords"
                    ? 15
                    : 20}
            </p>
          </article>
        ))}
      </div>
      <div className="mt-6 grid gap-5 lg:grid-cols-2">
        <AnalysisBlock
          icon={CheckCircle2}
          items={result.strengths}
          title="Matching strengths"
          tone="teal"
        />
        <AnalysisBlock
          icon={XCircle}
          items={result.missingRequirements}
          title="Missing requirements"
          tone="stone"
        />
        <AnalysisBlock
          icon={Lightbulb}
          items={result.profileImprovements}
          title="Profile improvements"
          tone="stone"
        />
        <AnalysisBlock
          icon={Target}
          items={result.applicationFocus}
          title="Suggested application focus"
          tone="teal"
        />
      </div>
    </>
  );
}

function AnalysisBlock({
  icon: Icon,
  title,
  items,
  tone,
}: {
  icon: typeof CheckCircle2;
  title: string;
  items: string[];
  tone: "teal" | "stone";
}) {
  return (
    <section className="rounded-[12px] border border-stone-200 bg-white p-6">
      <div className="flex items-center gap-3">
        <Icon
          className={
            tone === "teal" ? "size-5 text-teal-800" : "size-5 text-stone-500"
          }
        />
        <h2 className="font-semibold">{title}</h2>
      </div>
      <ul className="mt-4 space-y-3">
        {items.map((item) => (
          <li className="text-sm leading-6 text-stone-600" key={item}>
            {item}
          </li>
        ))}
      </ul>
    </section>
  );
}

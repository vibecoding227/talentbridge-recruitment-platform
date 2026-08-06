import { EditorialPage } from "@/components/marketing/editorial-page";

export default function PrivacyPage() {
  return (
    <EditorialPage
      eyebrow="Privacy notice · Version 1.0"
      title="Clear control over professional information."
      intro="This portfolio release demonstrates privacy-aware recruitment workflows. It is not presented as legal advice or a production privacy policy."
    >
      <section>
        <h2 className="text-xl font-semibold text-stone-950">
          Information shared in applications
        </h2>
        <p className="mt-3">
          Before submission, candidates review the selected CV, profile
          snapshot, cover message and screening answers that the employer will
          receive.
        </p>
      </section>
      <section>
        <h2 className="text-xl font-semibold text-stone-950">
          Document access
        </h2>
        <p className="mt-3">
          CVs are stored privately. Access is limited to the owner and an
          employer with a valid, non-withdrawn application relationship.
        </p>
      </section>
      <section>
        <h2 className="text-xl font-semibold text-stone-950">
          Guidance scores
        </h2>
        <p className="mt-3">
          Application Match Analysis is candidate-only guidance and is never an
          automated hiring decision.
        </p>
      </section>
    </EditorialPage>
  );
}

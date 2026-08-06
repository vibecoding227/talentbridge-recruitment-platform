import { EditorialPage } from "@/components/marketing/editorial-page";

export default function TermsPage() {
  return (
    <EditorialPage
      eyebrow="Terms"
      title="A safe environment for evaluating the product."
      intro="TalentBridge is a demonstration marketplace populated with fictional companies, jobs and accounts."
    >
      <section>
        <h2 className="text-xl font-semibold text-stone-950">
          Appropriate use
        </h2>
        <p className="mt-3">
          Do not upload sensitive, confidential or real recruitment documents to
          shared demonstration accounts. Demo data may be reset.
        </p>
      </section>
      <section>
        <h2 className="text-xl font-semibold text-stone-950">
          No employment relationship
        </h2>
        <p className="mt-3">
          Listings and application outcomes are fictional and do not constitute
          real employment offers or hiring decisions.
        </p>
      </section>
      <section>
        <h2 className="text-xl font-semibold text-stone-950">
          No automated decisions
        </h2>
        <p className="mt-3">
          Match analysis provides explainable guidance only and must not be used
          as the sole basis for a hiring decision.
        </p>
      </section>
    </EditorialPage>
  );
}

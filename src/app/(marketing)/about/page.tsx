import { EditorialPage } from "@/components/marketing/editorial-page";

export default function AboutPage() {
  return (
    <EditorialPage
      eyebrow="About TalentBridge"
      title="Professional hiring, made more considered."
      intro="TalentBridge is a portfolio demonstration of a secure European recruitment marketplace, designed around clear decisions and respectful candidate data."
    >
      <section>
        <h2 className="text-xl font-semibold text-stone-950">
          A practical product principle
        </h2>
        <p className="mt-3">
          Candidates should understand what they share. Employers should see the
          information they are authorised to review. Every important workflow
          should remain useful without decorative complexity.
        </p>
      </section>
      <section>
        <h2 className="text-xl font-semibold text-stone-950">
          Built as a real application
        </h2>
        <p className="mt-3">
          The experience uses role-aware authentication, relational data,
          row-level security, private document storage and complete hiring
          workflows rather than static dashboard mockups.
        </p>
      </section>
    </EditorialPage>
  );
}

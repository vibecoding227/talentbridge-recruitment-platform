import { EditorialPage } from "@/components/marketing/editorial-page";

export default function ContactPage() {
  return (
    <EditorialPage
      eyebrow="Contact"
      title="Let’s talk about thoughtful product development."
      intro="TalentBridge is a portfolio project. For project enquiries, use the contact channel on the portfolio or marketplace profile that brought you here."
    >
      <div className="rounded-[12px] border border-stone-200 bg-white p-6">
        <h2 className="text-xl font-semibold text-stone-950">
          What to include
        </h2>
        <p className="mt-3">
          Share the product outcome, the users involved and any technical
          constraints. No personal candidate information should be sent through
          general enquiries.
        </p>
      </div>
    </EditorialPage>
  );
}

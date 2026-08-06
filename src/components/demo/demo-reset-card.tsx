import { RotateCcw } from "lucide-react";

import { resetDemoAction } from "@/app/actions/demo";
import { Button } from "@/components/ui/button";

export function DemoResetCard() {
  return (
    <section className="rounded-[12px] border border-amber-200 bg-amber-50 p-6">
      <h2 className="flex items-center gap-2 font-semibold text-amber-950">
        <RotateCcw className="size-5" /> Reset demonstration data
      </h2>
      <p className="mt-2 text-sm leading-6 text-amber-900">
        Remove activity created through this shared account and restore its safe
        fictional baseline. Candidate uploads are removed from private Storage
        first.
      </p>
      <form action={resetDemoAction} className="mt-5">
        <Button type="submit" variant="danger">
          Reset demo account
        </Button>
      </form>
    </section>
  );
}

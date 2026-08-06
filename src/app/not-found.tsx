import { ArrowLeft } from "lucide-react";
import Link from "next/link";

import { Logo } from "@/components/brand/logo";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export default function NotFound() {
  return (
    <main className="container-shell grid min-h-screen place-items-center py-16">
      <div className="max-w-xl text-center">
        <div className="mb-10 flex justify-center">
          <Logo />
        </div>
        <p className="text-sm font-bold tracking-[0.2em] text-teal-800 uppercase">
          404 — Bridge not found
        </p>
        <h1 className="editorial-title mt-4 text-5xl font-semibold">
          This path doesn’t lead anywhere yet.
        </h1>
        <p className="mt-5 text-lg leading-8 text-stone-600">
          The opportunity may have moved, closed, or never existed.
        </p>
        <Link className={cn(buttonVariants(), "mt-8")} href="/">
          <ArrowLeft aria-hidden="true" className="size-4" /> Back to
          TalentBridge
        </Link>
      </div>
    </main>
  );
}

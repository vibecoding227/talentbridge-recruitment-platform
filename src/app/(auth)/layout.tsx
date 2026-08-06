import type { ReactNode } from "react";

import { Logo } from "@/components/brand/logo";

export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <main className="grid min-h-screen lg:grid-cols-[.9fr_1.1fr]">
      <section className="flex flex-col justify-between bg-teal-900 p-8 text-white sm:p-12 lg:p-16">
        <Logo />
        <div className="my-16 max-w-xl">
          <p className="text-sm font-bold tracking-[0.18em] text-teal-200 uppercase">
            Professional opportunity, made clearer
          </p>
          <h2 className="editorial-title mt-5 text-4xl leading-tight font-semibold sm:text-5xl">
            Build a career or a team with confidence.
          </h2>
          <p className="mt-5 leading-7 text-teal-50/80">
            Private candidate documents, transparent applications and practical
            hiring workflows in one considered platform.
          </p>
        </div>
        <p className="text-xs text-teal-100/65">
          TalentBridge portfolio demonstration
        </p>
      </section>
      <section className="grid place-items-center p-6 sm:p-12">
        {children}
      </section>
    </main>
  );
}

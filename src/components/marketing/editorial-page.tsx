import type { ReactNode } from "react";

export function EditorialPage({
  eyebrow,
  title,
  intro,
  children,
}: {
  eyebrow: string;
  title: string;
  intro: string;
  children: ReactNode;
}) {
  return (
    <section className="py-16 sm:py-24">
      <div className="container-shell">
        <div className="max-w-3xl">
          <p className="text-sm font-bold tracking-[0.17em] text-teal-800 uppercase">
            {eyebrow}
          </p>
          <h1 className="editorial-title mt-3 text-4xl font-semibold sm:text-5xl">
            {title}
          </h1>
          <p className="mt-6 text-lg leading-8 text-stone-600">{intro}</p>
        </div>
        <div className="mt-12 max-w-3xl space-y-8 leading-7 text-stone-600">
          {children}
        </div>
      </div>
    </section>
  );
}

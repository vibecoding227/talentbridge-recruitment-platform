export function PageHeading({
  eyebrow,
  title,
  description,
}: {
  eyebrow?: string;
  title: string;
  description: string;
}) {
  return (
    <header className="mb-8 max-w-3xl">
      {eyebrow ? (
        <p className="text-xs font-bold tracking-[0.18em] text-teal-800 uppercase">
          {eyebrow}
        </p>
      ) : null}
      <h1 className="editorial-title mt-2 text-3xl font-semibold text-stone-950 sm:text-4xl">
        {title}
      </h1>
      <p className="mt-3 leading-7 text-stone-600">{description}</p>
    </header>
  );
}

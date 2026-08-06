export function PlaceholderPanel({
  title,
  children,
}: {
  title: string;
  children: string;
}) {
  return (
    <section className="rounded-[12px] border border-stone-200 bg-[#fffdf9] p-6 shadow-[0_10px_35px_rgba(41,37,36,.04)]">
      <h2 className="font-semibold text-stone-950">{title}</h2>
      <p className="mt-2 max-w-2xl text-sm leading-6 text-stone-600">
        {children}
      </p>
    </section>
  );
}

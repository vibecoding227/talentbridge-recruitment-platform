import Link from "next/link";

export function Logo() {
  return (
    <Link className="inline-flex items-center gap-2 text-stone-950" href="/">
      <span className="grid size-9 place-items-center rounded-[10px] bg-teal-800 text-sm font-bold text-white">
        TB
      </span>
      <span className="text-lg font-bold tracking-tight">TalentBridge</span>
    </Link>
  );
}

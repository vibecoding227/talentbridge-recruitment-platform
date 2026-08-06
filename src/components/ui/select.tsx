import type { SelectHTMLAttributes } from "react";

import { cn } from "@/lib/utils";

export function Select({
  className,
  ...props
}: SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <select
      className={cn(
        "min-h-11 w-full rounded-[10px] border border-stone-300 bg-white px-3.5 text-sm text-stone-950 shadow-sm outline-none focus:border-teal-700 focus:ring-2 focus:ring-teal-700/15 disabled:bg-stone-100",
        className,
      )}
      {...props}
    />
  );
}

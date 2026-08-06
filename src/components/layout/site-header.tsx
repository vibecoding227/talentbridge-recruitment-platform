import { Menu } from "lucide-react";
import Link from "next/link";

import { Logo } from "@/components/brand/logo";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const links = [
  ["Jobs", "/jobs"],
  ["Companies", "/companies"],
  ["Pricing", "/pricing"],
  ["About", "/about"],
] as const;

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 border-b border-stone-200/80 bg-[#f7f5f0]/95 backdrop-blur">
      <div className="container-shell flex h-18 items-center justify-between gap-6">
        <Logo />
        <nav
          aria-label="Primary navigation"
          className="hidden items-center gap-7 md:flex"
        >
          {links.map(([label, href]) => (
            <Link
              className="text-sm font-medium text-stone-600 hover:text-stone-950"
              href={href}
              key={href}
            >
              {label}
            </Link>
          ))}
        </nav>
        <div className="hidden items-center gap-2 sm:flex">
          <Link
            className={cn(buttonVariants({ variant: "ghost", size: "sm" }))}
            href="/sign-in"
          >
            Sign in
          </Link>
          <Link className={cn(buttonVariants({ size: "sm" }))} href="/sign-up">
            Join TalentBridge
          </Link>
        </div>
        <Link
          aria-label="Open navigation"
          className="grid size-11 place-items-center rounded-[10px] border border-stone-300 bg-white md:hidden"
          href="/jobs"
        >
          <Menu aria-hidden="true" className="size-5" />
        </Link>
      </div>
    </header>
  );
}

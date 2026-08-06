import Link from "next/link";

import { Logo } from "@/components/brand/logo";

export function SiteFooter() {
  return (
    <footer className="border-t border-stone-200 bg-[#f1efe9] py-12">
      <div className="container-shell grid gap-10 md:grid-cols-[1.5fr_1fr_1fr]">
        <div className="space-y-4">
          <Logo />
          <p className="max-w-sm text-sm leading-6 text-stone-600">
            A trusted professional platform where ambitious people and modern
            companies find the right match.
          </p>
        </div>
        <div>
          <p className="mb-3 text-sm font-semibold">Explore</p>
          <div className="grid gap-2 text-sm text-stone-600">
            <Link href="/jobs">Jobs</Link>
            <Link href="/companies">Companies</Link>
            <Link href="/demo">Demo access</Link>
          </div>
        </div>
        <div>
          <p className="mb-3 text-sm font-semibold">Company</p>
          <div className="grid gap-2 text-sm text-stone-600">
            <Link href="/about">About</Link>
            <Link href="/contact">Contact</Link>
            <Link href="/privacy">Privacy</Link>
            <Link href="/terms">Terms</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}

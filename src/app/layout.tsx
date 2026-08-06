import type { Metadata } from "next";
import type { ReactNode } from "react";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "TalentBridge — Find the right professional match",
    template: "%s | TalentBridge",
  },
  description:
    "A trusted professional platform where ambitious people and modern European companies find the right match.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="flex min-h-full flex-col">{children}</body>
    </html>
  );
}

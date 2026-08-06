import { redirect } from "next/navigation";

import { getCurrentProfile } from "@/lib/auth/dal";

export const dynamic = "force-dynamic";

export default async function ContinuePage() {
  const profile = await getCurrentProfile();
  if (!profile) redirect("/sign-in");
  redirect(
    `/${profile.accountRole}/${profile.onboardingCompleted ? "dashboard" : "onboarding"}`,
  );
}

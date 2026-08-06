import { redirect } from "next/navigation";

import { getCurrentProfile } from "@/lib/auth/dal";
import { createClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export default async function ContinuePage() {
  const profile = await getCurrentProfile();
  if (!profile) redirect("/sign-in");
  const supabase = await createClient();
  const { data: isAdmin } = await supabase.rpc("is_current_user_admin");
  if (isAdmin === true) redirect("/admin/dashboard");
  redirect(
    `/${profile.accountRole}/${profile.onboardingCompleted ? "dashboard" : "onboarding"}`,
  );
}

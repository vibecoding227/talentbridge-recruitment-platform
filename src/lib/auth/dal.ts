import { cache } from "react";
import { redirect } from "next/navigation";

import { createClient } from "@/lib/supabase/server";

export type AccountRole = "candidate" | "employer";

export type AuthenticatedProfile = {
  userId: string;
  fullName: string;
  accountRole: AccountRole;
  onboardingCompleted: boolean;
  isDemo: boolean;
};

export const getCurrentProfile = cache(
  async (): Promise<AuthenticatedProfile | null> => {
    try {
      const supabase = await createClient();
      const { data: claimsData, error: claimsError } =
        await supabase.auth.getClaims();
      const userId = claimsData?.claims?.sub;
      if (claimsError || !userId) return null;

      const { data, error } = await supabase
        .from("profiles")
        .select(
          "user_id, full_name, account_role, onboarding_completed, is_demo",
        )
        .eq("user_id", userId)
        .single();

      if (error || !data) return null;
      return {
        userId: data.user_id as string,
        fullName: data.full_name as string,
        accountRole: data.account_role as AccountRole,
        onboardingCompleted: Boolean(data.onboarding_completed),
        isDemo: Boolean(data.is_demo),
      };
    } catch {
      return null;
    }
  },
);

export async function requireRole(role: AccountRole) {
  const profile = await getCurrentProfile();
  if (!profile) redirect(`/sign-in?next=/${role}/dashboard`);
  if (profile.accountRole !== role)
    redirect(`/${profile.accountRole}/dashboard`);
  return profile;
}

export const requireAdmin = cache(async () => {
  const profile = await getCurrentProfile();
  if (!profile) redirect("/sign-in?next=/admin/dashboard");
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("is_current_user_admin");
  if (error || data !== true) redirect(`/${profile.accountRole}/dashboard`);
  return {
    userId: profile.userId,
    fullName: profile.fullName,
    isDemo: profile.isDemo,
  };
});

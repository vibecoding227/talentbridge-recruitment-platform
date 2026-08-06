"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { getCurrentProfile } from "@/lib/auth/dal";
import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";

const demoCredentials = {
  candidate: ["DEMO_CANDIDATE_EMAIL", "DEMO_CANDIDATE_PASSWORD"],
  employer: ["DEMO_EMPLOYER_EMAIL", "DEMO_EMPLOYER_PASSWORD"],
  admin: ["DEMO_ADMIN_EMAIL", "DEMO_ADMIN_PASSWORD"],
} as const;

export async function demoSignInAction(formData: FormData) {
  const role = String(formData.get("role"));
  if (!(role in demoCredentials)) redirect("/demo?error=invalid");
  const [emailName, passwordName] =
    demoCredentials[role as keyof typeof demoCredentials];
  const email = process.env[emailName];
  const password = process.env[passwordName];
  if (!email || !password) redirect("/demo?error=unavailable");
  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) redirect("/demo?error=signin");
  redirect(role === "admin" ? "/admin/dashboard" : `/${role}/dashboard`);
}

export async function resetDemoAction() {
  const profile = await getCurrentProfile();
  if (!profile?.isDemo) redirect("/");
  const supabase = createAdminClient();
  if (profile.accountRole === "candidate") {
    const { data: documents, error: documentsError } = await supabase
      .from("uploaded_documents")
      .select("storage_path")
      .eq("owner_id", profile.userId);
    if (documentsError)
      redirect(`/${profile.accountRole}/settings?reset=failed`);
    const paths = (documents ?? []).map(
      (document) => document.storage_path as string,
    );
    if (paths.length) {
      const { error: storageError } = await supabase.storage
        .from("candidate-cvs")
        .remove(paths);
      if (storageError)
        redirect(`/${profile.accountRole}/settings?reset=failed`);
    }
  }
  const { error } = await supabase.rpc("reset_demo_data", {
    p_user_id: profile.userId,
  });
  if (error) redirect(`/${profile.accountRole}/settings?reset=failed`);
  revalidatePath(`/${profile.accountRole}`, "layout");
  redirect(`/${profile.accountRole}/dashboard?reset=complete`);
}

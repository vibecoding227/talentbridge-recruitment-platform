"use server";

import { revalidatePath } from "next/cache";

import { requireRole } from "@/lib/auth/dal";
import { createClient } from "@/lib/supabase/server";

export async function toggleSavedJobAction(jobId: string) {
  const profile = await requireRole("candidate");
  const supabase = await createClient();
  const { data } = await supabase
    .from("saved_jobs")
    .select("job_id")
    .eq("candidate_id", profile.userId)
    .eq("job_id", jobId)
    .maybeSingle();

  const result = data
    ? await supabase
        .from("saved_jobs")
        .delete()
        .eq("candidate_id", profile.userId)
        .eq("job_id", jobId)
    : await supabase
        .from("saved_jobs")
        .insert({ candidate_id: profile.userId, job_id: jobId });
  if (result.error)
    return { ok: false, message: "The saved job could not be updated." };

  revalidatePath("/jobs");
  revalidatePath("/candidate/saved-jobs");
  return { ok: true, saved: !data };
}

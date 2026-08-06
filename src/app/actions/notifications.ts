"use server";

import { revalidatePath } from "next/cache";

import { getCurrentProfile } from "@/lib/auth/dal";
import { createClient } from "@/lib/supabase/server";

export async function markNotificationReadAction(notificationId: string) {
  const profile = await getCurrentProfile();
  if (!profile || !/^[0-9a-f-]{36}$/i.test(notificationId)) return;
  const supabase = await createClient();
  const { error } = await supabase
    .from("notifications")
    .update({ read_at: new Date().toISOString() })
    .eq("id", notificationId)
    .eq("user_id", profile.userId);
  revalidatePath(`/${profile.accountRole}/notifications`);
  if (error) return;
}

export async function markAllNotificationsReadAction() {
  const profile = await getCurrentProfile();
  if (!profile) return;
  const supabase = await createClient();
  const { error } = await supabase
    .from("notifications")
    .update({ read_at: new Date().toISOString() })
    .eq("user_id", profile.userId)
    .is("read_at", null);
  revalidatePath(`/${profile.accountRole}/notifications`);
  if (error) return;
}

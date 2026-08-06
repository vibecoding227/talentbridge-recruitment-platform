"use server";

import { revalidatePath } from "next/cache";

import { getCurrentProfile } from "@/lib/auth/dal";
import { messageSchema } from "@/lib/messaging/schemas";
import { createClient } from "@/lib/supabase/server";

export async function sendMessageAction(input: unknown) {
  const profile = await getCurrentProfile();
  if (!profile) return { ok: false, message: "Sign in to send a message." };
  const parsed = messageSchema.safeParse(input);
  if (!parsed.success)
    return { ok: false, message: "Enter a message up to 5,000 characters." };
  const supabase = await createClient();
  const { error } = await supabase.from("messages").insert({
    conversation_id: parsed.data.conversationId,
    sender_id: profile.userId,
    body: parsed.data.body,
  });
  if (error) return { ok: false, message: "The message could not be sent." };
  await supabase
    .from("conversation_participants")
    .update({ last_read_at: new Date().toISOString() })
    .eq("conversation_id", parsed.data.conversationId)
    .eq("user_id", profile.userId);
  revalidatePath(`/${profile.accountRole}/messages`, "layout");
  return { ok: true, message: "Message sent." };
}

export async function markConversationReadAction(conversationId: string) {
  const profile = await getCurrentProfile();
  if (!profile || !/^[0-9a-f-]{36}$/i.test(conversationId))
    return { ok: false };
  const supabase = await createClient();
  const { error } = await supabase
    .from("conversation_participants")
    .update({ last_read_at: new Date().toISOString() })
    .eq("conversation_id", conversationId)
    .eq("user_id", profile.userId);
  return { ok: !error };
}

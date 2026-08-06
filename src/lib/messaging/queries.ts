import { notFound } from "next/navigation";

import {
  getCurrentProfile,
  requireRole,
  type AccountRole,
} from "@/lib/auth/dal";
import { createClient } from "@/lib/supabase/server";

type ConversationRow = {
  id: string;
  updated_at: string;
  application: {
    id: string;
    candidate_id: string;
    shared_profile_snapshot: Record<string, unknown>;
    job: { title: string; company: { name: string } };
  };
};

export async function getConversationList(role: AccountRole) {
  const profile = await requireRole(role);
  const supabase = await createClient();
  const { data } = await supabase
    .from("conversation_participants")
    .select(
      "last_read_at, conversation:conversations(id, updated_at, application:applications(id, candidate_id, shared_profile_snapshot, job:jobs(title, company:companies(name))))",
    )
    .eq("user_id", profile.userId);
  const rows = data ?? [];
  const conversations = await Promise.all(
    rows.map(async (row) => {
      const conversation = row.conversation as unknown as ConversationRow;
      const [{ data: latest }, { count }] = await Promise.all([
        supabase
          .from("messages")
          .select("body, sender_id, created_at")
          .eq("conversation_id", conversation.id)
          .order("created_at", { ascending: false })
          .limit(1)
          .maybeSingle(),
        supabase
          .from("messages")
          .select("id", { count: "exact", head: true })
          .eq("conversation_id", conversation.id)
          .neq("sender_id", profile.userId)
          .gt(
            "created_at",
            (row.last_read_at as string | null) ?? "1970-01-01T00:00:00.000Z",
          ),
      ]);
      const snapshot = conversation.application.shared_profile_snapshot as {
        identity?: { full_name?: string };
      };
      return {
        id: conversation.id,
        applicationId: conversation.application.id,
        jobTitle: conversation.application.job.title,
        counterpart:
          role === "candidate"
            ? conversation.application.job.company.name
            : (snapshot.identity?.full_name ?? "Candidate"),
        latest: latest ?? null,
        unread: count ?? 0,
        updatedAt: conversation.updated_at,
      };
    }),
  );
  return conversations.sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
}

export async function getConversation(
  role: AccountRole,
  conversationId: string,
) {
  const profile = await requireRole(role);
  const supabase = await createClient();
  const { data: conversation } = await supabase
    .from("conversations")
    .select(
      "id, application:applications(id, candidate_id, shared_profile_snapshot, job:jobs(title, company:companies(name)))",
    )
    .eq("id", conversationId)
    .single();
  if (!conversation) notFound();
  const { data: messages } = await supabase
    .from("messages")
    .select("id, sender_id, body, created_at")
    .eq("conversation_id", conversationId)
    .order("created_at");
  const application =
    conversation.application as unknown as ConversationRow["application"];
  const snapshot = application.shared_profile_snapshot as {
    identity?: { full_name?: string };
  };
  return {
    profile,
    applicationId: application.id,
    title: application.job.title,
    counterpart:
      role === "candidate"
        ? application.job.company.name
        : (snapshot.identity?.full_name ?? "Candidate"),
    messages: messages ?? [],
  };
}

export async function getUnreadCounts() {
  const profile = await getCurrentProfile();
  if (!profile) return { notifications: 0, messages: 0 };
  const supabase = await createClient();
  const [{ count }, { data }] = await Promise.all([
    supabase
      .from("notifications")
      .select("id", { count: "exact", head: true })
      .eq("user_id", profile.userId)
      .is("read_at", null),
    supabase.rpc("get_unread_message_count"),
  ]);
  return { notifications: count ?? 0, messages: Number(data ?? 0) };
}

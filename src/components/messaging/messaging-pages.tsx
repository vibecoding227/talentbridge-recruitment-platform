import { ArrowRight, MessageSquare } from "lucide-react";
import Link from "next/link";

import { ConversationThread } from "@/components/messaging/conversation-thread";
import { PageHeading } from "@/components/layout/page-heading";
import type { AccountRole } from "@/lib/auth/dal";
import { getConversation, getConversationList } from "@/lib/messaging/queries";

export async function MessagingInbox({ role }: { role: AccountRole }) {
  const conversations = await getConversationList(role);
  return (
    <>
      <PageHeading
        eyebrow="Hiring conversations"
        title="Messages"
        description="Every conversation is tied to a valid application relationship and remains useful without Realtime."
      />
      {conversations.length ? (
        <div className="space-y-3">
          {conversations.map((conversation) => (
            <Link
              className="flex items-center justify-between gap-4 rounded-[12px] border border-stone-200 bg-white p-5 hover:border-teal-700"
              href={`/${role}/messages/${conversation.id}`}
              key={conversation.id}
            >
              <div className="flex min-w-0 items-start gap-4">
                <div className="grid size-10 shrink-0 place-items-center rounded-[10px] bg-teal-50">
                  <MessageSquare className="size-5 text-teal-800" />
                </div>
                <div className="min-w-0">
                  <h2 className="font-semibold">{conversation.counterpart}</h2>
                  <p className="mt-1 text-sm text-stone-500">
                    {conversation.jobTitle}
                  </p>
                  <p className="mt-2 truncate text-sm text-stone-600">
                    {conversation.latest?.body ?? "No messages yet"}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                {conversation.unread ? (
                  <span className="grid min-w-6 place-items-center rounded-full bg-teal-800 px-1.5 py-1 text-xs font-bold text-white">
                    {conversation.unread}
                  </span>
                ) : null}
                <ArrowRight className="size-5 text-stone-400" />
              </div>
            </Link>
          ))}
        </div>
      ) : (
        <div className="rounded-[12px] border border-dashed border-stone-300 p-10 text-center">
          <h2 className="font-semibold">No conversations yet</h2>
          <p className="mt-2 text-sm text-stone-600">
            A conversation is created automatically with a confirmed
            application.
          </p>
        </div>
      )}
    </>
  );
}

export async function MessagingConversation({
  role,
  conversationId,
}: {
  role: AccountRole;
  conversationId: string;
}) {
  const data = await getConversation(role, conversationId);
  return (
    <>
      <PageHeading
        eyebrow={data.title}
        title={data.counterpart}
        description="Application-scoped conversation with persisted delivery and reliable refresh fallback."
      />
      <ConversationThread
        conversationId={conversationId}
        counterpart={data.counterpart}
        currentUserId={data.profile.userId}
        messages={
          data.messages as Array<{
            id: string;
            sender_id: string;
            body: string;
            created_at: string;
          }>
        }
      />
    </>
  );
}

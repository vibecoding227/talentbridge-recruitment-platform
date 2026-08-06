import { MessagingConversation } from "@/components/messaging/messaging-pages";

export default async function CandidateConversationPage({
  params,
}: {
  params: Promise<{ conversationId: string }>;
}) {
  const { conversationId } = await params;
  return (
    <MessagingConversation conversationId={conversationId} role="candidate" />
  );
}

"use client";

import { Send } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useState, useTransition } from "react";

import {
  markConversationReadAction,
  sendMessageAction,
} from "@/app/actions/messaging";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { createClient } from "@/lib/supabase/client";

type Message = {
  id: string;
  sender_id: string;
  body: string;
  created_at: string;
};

export function ConversationThread({
  conversationId,
  currentUserId,
  counterpart,
  messages,
}: {
  conversationId: string;
  currentUserId: string;
  counterpart: string;
  messages: Message[];
}) {
  const router = useRouter();
  const [body, setBody] = useState("");
  const [pending, startTransition] = useTransition();
  const [status, setStatus] = useState("");

  useEffect(() => {
    void markConversationReadAction(conversationId);
    const refresh = () => router.refresh();
    const onFocus = () => {
      refresh();
      void markConversationReadAction(conversationId);
    };
    window.addEventListener("focus", onFocus);
    const interval = window.setInterval(refresh, 12_000);
    const supabase = createClient();
    const channel = supabase
      .channel(`conversation:${conversationId}`)
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "messages",
          filter: `conversation_id=eq.${conversationId}`,
        },
        onFocus,
      )
      .subscribe();
    return () => {
      window.removeEventListener("focus", onFocus);
      window.clearInterval(interval);
      void supabase.removeChannel(channel);
    };
  }, [conversationId, router]);

  function send() {
    const message = body.trim();
    if (!message) return;
    startTransition(async () => {
      const result = await sendMessageAction({ conversationId, body: message });
      setStatus(result.message);
      if (result.ok) {
        setBody("");
        router.refresh();
      }
    });
  }

  return (
    <div className="overflow-hidden rounded-[12px] border border-stone-200 bg-white">
      <div className="max-h-[58vh] min-h-80 space-y-4 overflow-y-auto p-5 sm:p-7">
        {messages.length ? (
          messages.map((message) => {
            const own = message.sender_id === currentUserId;
            return (
              <article
                className={own ? "ml-auto max-w-[85%]" : "max-w-[85%]"}
                key={message.id}
              >
                <p className="mb-1 text-xs text-stone-500">
                  {own ? "You" : counterpart} ·{" "}
                  {new Date(message.created_at).toLocaleString("en-GB")}
                </p>
                <p
                  className={
                    own
                      ? "rounded-[12px] rounded-br-sm bg-teal-800 px-4 py-3 text-sm leading-6 whitespace-pre-line text-white"
                      : "rounded-[12px] rounded-bl-sm bg-stone-100 px-4 py-3 text-sm leading-6 whitespace-pre-line text-stone-800"
                  }
                >
                  {message.body}
                </p>
              </article>
            );
          })
        ) : (
          <div className="grid min-h-72 place-items-center text-center">
            <div>
              <h2 className="font-semibold">Start the conversation</h2>
              <p className="mt-2 text-sm text-stone-500">
                Messages are persisted before any live update is shown.
              </p>
            </div>
          </div>
        )}
      </div>
      <div className="border-t border-stone-200 bg-[#faf9f6] p-4">
        <Textarea
          aria-label="Message"
          onChange={(event) => setBody(event.target.value)}
          placeholder={`Message ${counterpart}…`}
          rows={3}
          value={body}
        />
        <div className="mt-3 flex items-center justify-between gap-3">
          <p className="text-xs text-stone-500">
            Live updates enhance a reliable 12-second refresh fallback.
          </p>
          <Button
            disabled={pending || !body.trim()}
            onClick={send}
            type="button"
          >
            <Send className="size-4" /> {pending ? "Sending…" : "Send"}
          </Button>
        </div>
        {status ? (
          <p className="mt-2 text-xs text-stone-500" role="status">
            {status}
          </p>
        ) : null}
      </div>
    </div>
  );
}

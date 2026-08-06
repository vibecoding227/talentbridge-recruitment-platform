"use client";

import { useState, useTransition } from "react";

import { addEmployerNoteAction } from "@/app/actions/applications";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";

export function EmployerNoteForm({ applicationId }: { applicationId: string }) {
  const [body, setBody] = useState("");
  const [pending, startTransition] = useTransition();
  const [message, setMessage] = useState("");
  return (
    <div>
      <Textarea
        aria-label="Private employer note"
        onChange={(event) => setBody(event.target.value)}
        placeholder="Add context visible only to the company owner…"
        rows={4}
        value={body}
      />
      <Button
        className="mt-3"
        disabled={pending || !body.trim()}
        onClick={() =>
          startTransition(async () => {
            const result = await addEmployerNoteAction(applicationId, body);
            setMessage(result.message);
            if (result.ok) setBody("");
          })
        }
        size="sm"
        type="button"
        variant="secondary"
      >
        {pending ? "Saving…" : "Add private note"}
      </Button>
      {message ? (
        <p className="mt-2 text-sm text-stone-600" role="status">
          {message}
        </p>
      ) : null}
    </div>
  );
}

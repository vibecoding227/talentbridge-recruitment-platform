"use client";

import { useState, useTransition } from "react";

import { changeJobStatusAction } from "@/app/actions/employer-jobs";
import { Button } from "@/components/ui/button";

export function JobStatusButton({
  jobId,
  status,
  label,
  variant = "secondary",
}: {
  jobId: string;
  status: "published" | "paused" | "closed";
  label: string;
  variant?: "primary" | "secondary" | "danger";
}) {
  const [pending, startTransition] = useTransition();
  const [message, setMessage] = useState("");
  return (
    <div>
      <Button
        disabled={pending}
        onClick={() =>
          startTransition(async () =>
            setMessage((await changeJobStatusAction(jobId, status)).message),
          )
        }
        size="sm"
        type="button"
        variant={variant}
      >
        {pending ? "Updating…" : label}
      </Button>
      {message ? (
        <span className="sr-only" role="status">
          {message}
        </span>
      ) : null}
    </div>
  );
}

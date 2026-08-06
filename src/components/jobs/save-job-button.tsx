"use client";

import { Bookmark } from "lucide-react";
import { useState, useTransition } from "react";

import { toggleSavedJobAction } from "@/app/actions/saved-jobs";
import { Button } from "@/components/ui/button";

export function SaveJobButton({
  jobId,
  initialSaved,
  compact = false,
}: {
  jobId: string;
  initialSaved: boolean;
  compact?: boolean;
}) {
  const [saved, setSaved] = useState(initialSaved);
  const [pending, startTransition] = useTransition();
  return (
    <Button
      aria-label={saved ? "Remove saved job" : "Save job"}
      disabled={pending}
      onClick={() =>
        startTransition(async () => {
          const result = await toggleSavedJobAction(jobId);
          if (result.ok) setSaved(Boolean(result.saved));
        })
      }
      size={compact ? "sm" : "default"}
      type="button"
      variant="secondary"
    >
      <Bookmark className={`size-4 ${saved ? "fill-current" : ""}`} />
      {compact ? null : saved ? "Saved" : "Save job"}
    </Button>
  );
}

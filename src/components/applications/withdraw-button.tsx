"use client";

import { useState, useTransition } from "react";

import { withdrawApplicationAction } from "@/app/actions/applications";
import { Button } from "@/components/ui/button";

export function WithdrawButton({ applicationId }: { applicationId: string }) {
  const [pending, startTransition] = useTransition();
  const [message, setMessage] = useState("");
  return (
    <div>
      <Button
        disabled={pending}
        onClick={() =>
          startTransition(async () =>
            setMessage(
              (await withdrawApplicationAction(applicationId)).message,
            ),
          )
        }
        type="button"
        variant="danger"
      >
        {pending ? "Withdrawing…" : "Withdraw application"}
      </Button>
      {message ? (
        <p className="mt-2 text-sm text-stone-600" role="status">
          {message}
        </p>
      ) : null}
    </div>
  );
}

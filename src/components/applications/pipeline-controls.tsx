"use client";

import { useState, useTransition } from "react";

import { changeApplicationStageAction } from "@/app/actions/applications";
import { Button } from "@/components/ui/button";
import { Select } from "@/components/ui/select";
import {
  employerTransitions,
  type ApplicationStage,
} from "@/lib/applications/schemas";

export function PipelineControls({
  applicationId,
  currentStage,
}: {
  applicationId: string;
  currentStage: ApplicationStage;
}) {
  const options = employerTransitions[currentStage];
  const [stage, setStage] = useState<ApplicationStage | "">(options[0] ?? "");
  const [pending, startTransition] = useTransition();
  const [message, setMessage] = useState("");
  if (!options.length)
    return (
      <p className="text-sm text-stone-500">
        This application is in a terminal stage.
      </p>
    );
  return (
    <div>
      <div className="flex flex-col gap-2 sm:flex-row">
        <Select
          aria-label="Next application stage"
          onChange={(event) => setStage(event.target.value as ApplicationStage)}
          value={stage}
        >
          {options.map((option) => (
            <option key={option} value={option}>
              {option.replaceAll("_", " ")}
            </option>
          ))}
        </Select>
        <Button
          disabled={pending || !stage}
          onClick={() =>
            stage &&
            startTransition(async () =>
              setMessage(
                (await changeApplicationStageAction(applicationId, stage))
                  .message,
              ),
            )
          }
          type="button"
        >
          {pending ? "Updating…" : "Move candidate"}
        </Button>
      </div>
      {message ? (
        <p className="mt-2 text-sm text-stone-600" role="status">
          {message}
        </p>
      ) : null}
    </div>
  );
}

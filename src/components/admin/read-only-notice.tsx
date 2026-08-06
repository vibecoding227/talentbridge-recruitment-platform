import { LockKeyhole } from "lucide-react";

export function ReadOnlyNotice() {
  return (
    <div className="mb-6 flex items-start gap-3 rounded-[10px] border border-blue-200 bg-blue-50 p-4 text-sm text-blue-950">
      <LockKeyhole className="mt-0.5 size-4 shrink-0" />
      <p>
        <strong>Read-only demonstration.</strong> Moderation, suspension,
        deletion and report-resolution mutations are intentionally unavailable.
      </p>
    </div>
  );
}

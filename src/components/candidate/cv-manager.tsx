"use client";

import {
  Download,
  FileText,
  ShieldCheck,
  Star,
  Trash2,
  Upload,
} from "lucide-react";
import { useActionState, useState, useTransition } from "react";

import {
  deleteCvAction,
  setDefaultCvAction,
  uploadCvAction,
  type CvActionResult,
} from "@/app/actions/candidate-cv";
import { Button } from "@/components/ui/button";

export type CvDocument = {
  id: string;
  originalName: string;
  byteSize: number;
  mimeType: string;
  isDefault: boolean;
  createdAt: string;
};

export function CvManager({ documents }: { documents: CvDocument[] }) {
  const [state, uploadAction, uploadPending] = useActionState(uploadCvAction, {
    ok: true,
    message: "",
  });
  const [pending, startTransition] = useTransition();
  const [status, setStatus] = useState<CvActionResult | null>(null);

  function run(action: () => Promise<CvActionResult>) {
    startTransition(async () => setStatus(await action()));
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[.8fr_1.2fr]">
      <form
        action={uploadAction}
        className="rounded-[12px] border border-stone-200 bg-[#fffdf9] p-6 shadow-sm"
      >
        <Upload className="size-7 text-teal-800" />
        <h2 className="mt-5 text-lg font-semibold">Upload a private CV</h2>
        <p className="mt-2 text-sm leading-6 text-stone-600">
          PDF or DOCX, up to 5 MB. Files are never published at a public URL.
        </p>
        <label className="mt-6 block rounded-[10px] border border-dashed border-stone-300 bg-stone-50 p-5 text-sm font-medium">
          <span>Choose CV file</span>
          <input
            accept=".pdf,.docx,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
            className="mt-3 block w-full text-sm"
            name="cv"
            required
            type="file"
          />
        </label>
        <label className="mt-4 flex items-center gap-2 text-sm">
          <input defaultChecked name="makeDefault" type="checkbox" /> Use for
          future applications by default
        </label>
        {state.message ? (
          <p
            className={
              state.ok
                ? "mt-4 text-sm text-teal-800"
                : "mt-4 text-sm text-red-700"
            }
            role="status"
          >
            {state.message}
          </p>
        ) : null}
        <Button className="mt-5 w-full" disabled={uploadPending} type="submit">
          {uploadPending ? "Uploading…" : "Upload securely"}
        </Button>
      </form>

      <section className="rounded-[12px] border border-stone-200 bg-[#fffdf9] p-6 shadow-sm">
        <div className="flex items-center gap-3">
          <ShieldCheck className="size-6 text-teal-800" />
          <div>
            <h2 className="font-semibold">Your CVs</h2>
            <p className="text-sm text-stone-500">
              Only authorised application employers can access a selected CV.
            </p>
          </div>
        </div>
        <div className="mt-6 space-y-3">
          {documents.length ? (
            documents.map((document) => (
              <article
                className="flex flex-col gap-4 rounded-[10px] border border-stone-200 p-4 sm:flex-row sm:items-center sm:justify-between"
                key={document.id}
              >
                <div className="flex min-w-0 items-center gap-3">
                  <span className="grid size-10 shrink-0 place-items-center rounded-[10px] bg-stone-100">
                    <FileText className="size-5 text-stone-600" />
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold">
                      {document.originalName}
                    </p>
                    <p className="mt-1 text-xs text-stone-500">
                      {(document.byteSize / 1024 / 1024).toFixed(2)} MB ·{" "}
                      {new Date(document.createdAt).toLocaleDateString("en-GB")}
                      {document.isDefault ? " · Default" : ""}
                    </p>
                  </div>
                </div>
                <div className="flex gap-1">
                  <a
                    aria-label={`Download ${document.originalName}`}
                    className="grid size-10 place-items-center rounded-[10px] text-stone-600 hover:bg-stone-100"
                    href={`/candidate/cv/${document.id}/download`}
                  >
                    <Download className="size-4" />
                  </a>
                  {!document.isDefault ? (
                    <Button
                      aria-label={`Set ${document.originalName} as default`}
                      disabled={pending}
                      onClick={() => run(() => setDefaultCvAction(document.id))}
                      size="sm"
                      type="button"
                      variant="ghost"
                    >
                      <Star className="size-4" />
                    </Button>
                  ) : null}
                  <Button
                    aria-label={`Delete ${document.originalName}`}
                    disabled={pending}
                    onClick={() => run(() => deleteCvAction(document.id))}
                    size="sm"
                    type="button"
                    variant="ghost"
                  >
                    <Trash2 className="size-4" />
                  </Button>
                </div>
              </article>
            ))
          ) : (
            <div className="rounded-[10px] border border-dashed border-stone-300 p-8 text-center">
              <FileText className="mx-auto size-7 text-stone-400" />
              <p className="mt-3 text-sm font-medium">No CV uploaded yet</p>
              <p className="mt-1 text-xs text-stone-500">
                Upload one to prepare for applications.
              </p>
            </div>
          )}
        </div>
        {status ? (
          <p
            className={
              status.ok
                ? "mt-4 text-sm text-teal-800"
                : "mt-4 text-sm text-red-700"
            }
            role="status"
          >
            {status.message}
          </p>
        ) : null}
      </section>
    </div>
  );
}

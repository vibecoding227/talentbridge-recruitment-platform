import type { NextRequest } from "next/server";

import { getCurrentProfile } from "@/lib/auth/dal";
import { safeDownloadName } from "@/lib/candidate/cv-validation";
import { createClient } from "@/lib/supabase/server";

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ applicationId: string }> },
) {
  const profile = await getCurrentProfile();
  if (!profile || profile.accountRole !== "employer")
    return new Response("Unauthorized", { status: 401 });
  const { applicationId } = await params;
  const supabase = await createClient();
  const { data: application } = await supabase
    .from("applications")
    .select("cv_document_id, current_stage")
    .eq("id", applicationId)
    .single();
  if (!application || application.current_stage === "withdrawn")
    return new Response("Not found", { status: 404 });
  const { data: document } = await supabase
    .from("uploaded_documents")
    .select("storage_path, original_name, mime_type")
    .eq("id", application.cv_document_id)
    .single();
  if (!document) return new Response("Not found", { status: 404 });
  const { data, error } = await supabase.storage
    .from("candidate-cvs")
    .download(document.storage_path as string);
  if (error || !data) return new Response("Not found", { status: 404 });
  return new Response(data, {
    headers: {
      "Content-Type": document.mime_type as string,
      "Content-Disposition": `attachment; filename="${safeDownloadName(document.original_name as string)}"`,
      "Cache-Control": "private, no-store",
      "X-Content-Type-Options": "nosniff",
    },
  });
}

import { CvManager, type CvDocument } from "@/components/candidate/cv-manager";
import { PageHeading } from "@/components/layout/page-heading";
import { requireRole } from "@/lib/auth/dal";
import { createClient } from "@/lib/supabase/server";

export const metadata = { title: "Private CVs" };

export default async function CandidateCvPage() {
  const profile = await requireRole("candidate");
  const supabase = await createClient();
  const { data } = await supabase
    .from("uploaded_documents")
    .select("id, original_name, byte_size, mime_type, is_default, created_at")
    .eq("owner_id", profile.userId)
    .order("created_at", { ascending: false });
  const documents: CvDocument[] = (data ?? []).map((item) => ({
    id: item.id as string,
    originalName: item.original_name as string,
    byteSize: item.byte_size as number,
    mimeType: item.mime_type as string,
    isDefault: Boolean(item.is_default),
    createdAt: item.created_at as string,
  }));
  return (
    <>
      <PageHeading
        eyebrow="Private documents"
        title="Keep your CV ready and controlled"
        description="Choose which CV accompanies each application. TalentBridge never exposes candidate documents publicly."
      />
      <CvManager documents={documents} />
    </>
  );
}

"use server";

import { randomUUID } from "node:crypto";
import { revalidatePath } from "next/cache";

import { requireRole } from "@/lib/auth/dal";
import { validateCvFile } from "@/lib/candidate/cv-validation";
import { createClient } from "@/lib/supabase/server";

export type CvActionResult = { ok: boolean; message: string };

export async function uploadCvAction(
  _state: CvActionResult,
  formData: FormData,
): Promise<CvActionResult> {
  const profile = await requireRole("candidate");
  const file = formData.get("cv");
  if (!(file instanceof File))
    return { ok: false, message: "Choose a CV file." };

  const validation = await validateCvFile(file);
  if (!validation.ok) return validation;

  const documentId = randomUUID();
  const storagePath = `${profile.userId}/${documentId}/cv.${validation.extension}`;
  const supabase = await createClient();
  const { error: uploadError } = await supabase.storage
    .from("candidate-cvs")
    .upload(storagePath, validation.bytes, {
      contentType: validation.mimeType,
      upsert: false,
    });
  if (uploadError)
    return {
      ok: false,
      message: "The CV could not be uploaded. Please try again.",
    };

  const { count } = await supabase
    .from("uploaded_documents")
    .select("id", { count: "exact", head: true })
    .eq("owner_id", profile.userId);
  const makeDefault = formData.get("makeDefault") === "on" || count === 0;
  const { error: metadataError } = await supabase
    .from("uploaded_documents")
    .insert({
      id: documentId,
      owner_id: profile.userId,
      storage_path: storagePath,
      original_name: file.name.slice(0, 255),
      mime_type: validation.mimeType,
      byte_size: file.size,
      is_default: false,
    });

  if (metadataError) {
    await supabase.storage.from("candidate-cvs").remove([storagePath]);
    return { ok: false, message: "The CV metadata could not be saved." };
  }

  if (makeDefault) {
    await supabase
      .from("uploaded_documents")
      .update({ is_default: false })
      .eq("owner_id", profile.userId);
    const { error: defaultError } = await supabase
      .from("uploaded_documents")
      .update({ is_default: true })
      .eq("id", documentId)
      .eq("owner_id", profile.userId);
    if (defaultError)
      return {
        ok: false,
        message: "The CV uploaded, but could not be set as default.",
      };
  }

  revalidatePath("/candidate/cv");
  return { ok: true, message: "CV uploaded securely." };
}

export async function setDefaultCvAction(
  documentId: string,
): Promise<CvActionResult> {
  const profile = await requireRole("candidate");
  const supabase = await createClient();
  const { data: document } = await supabase
    .from("uploaded_documents")
    .select("id")
    .eq("id", documentId)
    .eq("owner_id", profile.userId)
    .single();
  if (!document) return { ok: false, message: "CV not found." };

  await supabase
    .from("uploaded_documents")
    .update({ is_default: false })
    .eq("owner_id", profile.userId);
  const { error } = await supabase
    .from("uploaded_documents")
    .update({ is_default: true })
    .eq("id", documentId)
    .eq("owner_id", profile.userId);
  if (error)
    return { ok: false, message: "The default CV could not be changed." };

  revalidatePath("/candidate/cv");
  return { ok: true, message: "Default CV updated." };
}

export async function deleteCvAction(
  documentId: string,
): Promise<CvActionResult> {
  const profile = await requireRole("candidate");
  const supabase = await createClient();
  const { data: document } = await supabase
    .from("uploaded_documents")
    .select("id, storage_path")
    .eq("id", documentId)
    .eq("owner_id", profile.userId)
    .single();
  if (!document) return { ok: false, message: "CV not found." };

  const { count: activeReferences } = await supabase
    .from("applications")
    .select("id", { count: "exact", head: true })
    .eq("cv_document_id", documentId)
    .neq("current_stage", "withdrawn");
  if (activeReferences)
    return {
      ok: false,
      message: "Withdraw applications using this CV before deleting it.",
    };

  const { error: storageError } = await supabase.storage
    .from("candidate-cvs")
    .remove([document.storage_path as string]);
  if (storageError)
    return { ok: false, message: "The private file could not be deleted." };

  const { error } = await supabase
    .from("uploaded_documents")
    .delete()
    .eq("id", documentId)
    .eq("owner_id", profile.userId);
  if (error)
    return { ok: false, message: "The CV record could not be deleted." };

  revalidatePath("/candidate/cv");
  return { ok: true, message: "CV deleted." };
}

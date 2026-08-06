"use server";

import { revalidatePath } from "next/cache";

import { requireRole } from "@/lib/auth/dal";
import { companySchema, slugify } from "@/lib/employer/schemas";
import { createClient } from "@/lib/supabase/server";

export type EmployerActionResult = {
  ok: boolean;
  message: string;
  id?: string;
};

export async function saveCompanyAction(
  input: unknown,
): Promise<EmployerActionResult> {
  const profile = await requireRole("employer");
  const parsed = companySchema.safeParse(input);
  if (!parsed.success)
    return { ok: false, message: "Review the company details and try again." };

  const value = parsed.data;
  const supabase = await createClient();
  const { data: membership } = await supabase
    .from("company_members")
    .select("company_id")
    .eq("user_id", profile.userId)
    .eq("member_role", "owner")
    .maybeSingle();

  const companyValues = {
    name: value.name,
    slug: membership?.company_id
      ? undefined
      : `${slugify(value.name)}-${profile.userId.slice(0, 6)}`,
    tagline: value.tagline || null,
    description: value.description,
    industry: value.industry,
    company_size: value.companySize,
    website_url: value.websiteUrl || null,
    city: value.city || null,
    country_code: value.countryCode,
    is_public: value.isPublic,
  };

  const companyResult = membership?.company_id
    ? await supabase
        .from("companies")
        .update(companyValues)
        .eq("id", membership.company_id)
        .select("id")
        .single()
    : await supabase
        .from("companies")
        .insert({ ...companyValues, created_by: profile.userId })
        .select("id")
        .single();

  if (companyResult.error || !companyResult.data) {
    return {
      ok: false,
      message: "The company could not be saved. Check that its name is unique.",
    };
  }

  const [{ error: employerError }, { error: profileError }] = await Promise.all(
    [
      supabase
        .from("employer_profiles")
        .update({ job_title: value.employerJobTitle || null })
        .eq("user_id", profile.userId),
      supabase
        .from("profiles")
        .update({ onboarding_completed: true })
        .eq("user_id", profile.userId),
    ],
  );
  if (employerError || profileError) {
    return {
      ok: false,
      message:
        "The company was saved, but onboarding details need another attempt.",
    };
  }

  revalidatePath("/employer", "layout");
  revalidatePath("/companies");
  return {
    ok: true,
    message: "Company profile saved.",
    id: companyResult.data.id as string,
  };
}

function validLogo(bytes: Uint8Array, type: string) {
  if (type === "image/png")
    return (
      bytes[0] === 0x89 &&
      bytes[1] === 0x50 &&
      bytes[2] === 0x4e &&
      bytes[3] === 0x47
    );
  if (type === "image/jpeg")
    return bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
  if (type === "image/webp")
    return (
      String.fromCharCode(...bytes.slice(0, 4)) === "RIFF" &&
      String.fromCharCode(...bytes.slice(8, 12)) === "WEBP"
    );
  return false;
}

export async function uploadCompanyLogoAction(
  formData: FormData,
): Promise<EmployerActionResult> {
  await requireRole("employer");
  const file = formData.get("logo");
  if (!(file instanceof File) || file.size < 1 || file.size > 2 * 1024 * 1024)
    return {
      ok: false,
      message: "Choose a PNG, JPEG or WebP image up to 2 MB.",
    };
  if (!["image/png", "image/jpeg", "image/webp"].includes(file.type))
    return { ok: false, message: "Choose a PNG, JPEG or WebP image." };
  const bytes = new Uint8Array(await file.arrayBuffer());
  if (!validLogo(bytes, file.type))
    return {
      ok: false,
      message: "The file contents do not match its image type.",
    };

  const supabase = await createClient();
  const { data: membership } = await supabase
    .from("company_members")
    .select("company_id, company:companies(logo_path)")
    .eq("member_role", "owner")
    .single();
  if (!membership)
    return { ok: false, message: "Create your company before adding a logo." };

  const extension =
    file.type === "image/png"
      ? "png"
      : file.type === "image/webp"
        ? "webp"
        : "jpg";
  const path = `${membership.company_id}/logo-${crypto.randomUUID()}.${extension}`;
  const { error: uploadError } = await supabase.storage
    .from("company-assets")
    .upload(path, bytes, {
      contentType: file.type,
      upsert: false,
    });
  if (uploadError)
    return { ok: false, message: "The logo could not be uploaded." };

  const { error: updateError } = await supabase
    .from("companies")
    .update({ logo_path: path })
    .eq("id", membership.company_id);
  if (updateError) {
    await supabase.storage.from("company-assets").remove([path]);
    return {
      ok: false,
      message: "The logo could not be attached to the company.",
    };
  }
  const company = membership.company as unknown as {
    logo_path: string | null;
  } | null;
  if (company?.logo_path)
    await supabase.storage.from("company-assets").remove([company.logo_path]);
  revalidatePath("/employer/company");
  revalidatePath("/companies", "layout");
  return { ok: true, message: "Company logo updated." };
}

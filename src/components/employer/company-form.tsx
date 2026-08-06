"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Building2, Upload } from "lucide-react";
import { useState, useTransition } from "react";
import { useForm, type Resolver } from "react-hook-form";

import {
  saveCompanyAction,
  uploadCompanyLogoAction,
} from "@/app/actions/employer-company";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { companySchema, type CompanyFormValues } from "@/lib/employer/schemas";

export function CompanyForm({
  defaultValues,
  exists,
}: {
  defaultValues: CompanyFormValues;
  exists: boolean;
}) {
  const [pending, startTransition] = useTransition();
  const [status, setStatus] = useState<{ ok: boolean; message: string } | null>(
    null,
  );
  const [logo, setLogo] = useState<File | null>(null);
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<CompanyFormValues>({
    defaultValues,
    resolver: zodResolver(companySchema) as Resolver<CompanyFormValues>,
  });

  const submit = (values: CompanyFormValues) =>
    startTransition(async () => {
      setStatus(await saveCompanyAction(values));
    });

  const uploadLogo = () =>
    startTransition(async () => {
      const file = logo;
      if (!file)
        return setStatus({ ok: false, message: "Choose an image first." });
      const formData = new FormData();
      formData.set("logo", file);
      setStatus(await uploadCompanyLogoAction(formData));
    });

  return (
    <div className="grid gap-6 xl:grid-cols-[1fr_300px]">
      <form
        className="space-y-6 rounded-[12px] border border-stone-200 bg-[#fffdf9] p-6 shadow-sm"
        onSubmit={handleSubmit(submit)}
      >
        <div className="grid gap-5 sm:grid-cols-2">
          <Field
            error={errors.name?.message}
            htmlFor="name"
            label="Company name"
          >
            <Input id="name" {...register("name")} />
          </Field>
          <Field
            error={errors.industry?.message}
            htmlFor="industry"
            label="Industry"
          >
            <Input
              id="industry"
              placeholder="Technology"
              {...register("industry")}
            />
          </Field>
          <div className="sm:col-span-2">
            <Field
              error={errors.tagline?.message}
              htmlFor="tagline"
              label="Tagline"
            >
              <Input
                id="tagline"
                placeholder="A concise statement about the company"
                {...register("tagline")}
              />
            </Field>
          </div>
          <div className="sm:col-span-2">
            <Field
              error={errors.description?.message}
              htmlFor="description"
              label="Company description"
            >
              <Textarea
                id="description"
                rows={7}
                {...register("description")}
              />
            </Field>
          </div>
          <Field
            error={errors.companySize?.message}
            htmlFor="companySize"
            label="Company size"
          >
            <Select id="companySize" {...register("companySize")}>
              {["1-10", "11-50", "51-200", "201-500", "501-1000", "1000+"].map(
                (size) => (
                  <option key={size}>{size}</option>
                ),
              )}
            </Select>
          </Field>
          <Field
            error={errors.websiteUrl?.message}
            htmlFor="websiteUrl"
            label="Website"
          >
            <Input
              id="websiteUrl"
              placeholder="https://example.com"
              type="url"
              {...register("websiteUrl")}
            />
          </Field>
          <Field error={errors.city?.message} htmlFor="city" label="City">
            <Input id="city" {...register("city")} />
          </Field>
          <Field
            error={errors.countryCode?.message}
            htmlFor="countryCode"
            label="Country code"
          >
            <Input
              id="countryCode"
              maxLength={2}
              {...register("countryCode")}
            />
          </Field>
          <div className="sm:col-span-2">
            <Field
              error={errors.employerJobTitle?.message}
              htmlFor="employerJobTitle"
              label="Your role at the company"
            >
              <Input
                id="employerJobTitle"
                placeholder="Talent lead"
                {...register("employerJobTitle")}
              />
            </Field>
          </div>
        </div>
        <label className="flex items-start gap-3 rounded-[10px] border border-stone-200 p-4 text-sm">
          <input
            className="mt-1 accent-teal-800"
            type="checkbox"
            {...register("isPublic")}
          />
          <span>
            <strong className="block text-stone-900">
              Public company profile
            </strong>
            <span className="mt-1 block text-stone-600">
              Show this company in the directory. Jobs still require separate
              approval.
            </span>
          </span>
        </label>
        {status ? (
          <p
            className={
              status.ok ? "text-sm text-teal-800" : "text-sm text-red-700"
            }
            role="status"
          >
            {status.message}
          </p>
        ) : null}
        <Button disabled={pending} type="submit">
          {pending ? "Saving…" : exists ? "Save company" : "Create company"}
        </Button>
      </form>
      <aside className="h-fit rounded-[12px] border border-stone-200 bg-white p-5">
        <Building2 className="size-7 text-teal-800" />
        <h2 className="mt-4 font-semibold">Company logo</h2>
        <p className="mt-2 text-sm leading-6 text-stone-600">
          PNG, JPEG or WebP, up to 2 MB. The owner-scoped path is generated on
          the server.
        </p>
        <Input
          accept="image/png,image/jpeg,image/webp"
          className="mt-4 py-2"
          disabled={!exists}
          onChange={(event) => setLogo(event.target.files?.[0] ?? null)}
          type="file"
        />
        <Button
          className="mt-3 w-full"
          disabled={!exists || pending}
          onClick={uploadLogo}
          type="button"
          variant="secondary"
        >
          <Upload className="size-4" /> Upload logo
        </Button>
        {!exists ? (
          <p className="mt-3 text-xs text-stone-500">
            Save the company before uploading its logo.
          </p>
        ) : null}
      </aside>
    </div>
  );
}

"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { useForm, useWatch, type Resolver } from "react-hook-form";

import { saveJobAction } from "@/app/actions/employer-jobs";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { jobSchema, type JobFormValues } from "@/lib/employer/schemas";

type Skill = { id: string; name: string };

export function JobForm({
  defaultValues,
  skills,
}: {
  defaultValues: JobFormValues;
  skills: Skill[];
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [status, setStatus] = useState<string | null>(null);
  const {
    register,
    control,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<JobFormValues>({
    defaultValues,
    resolver: zodResolver(jobSchema) as Resolver<JobFormValues>,
  });
  const selectedSkills = useWatch({ control, name: "skills" }) ?? [];

  function toggleSkill(skillId: string) {
    const exists = selectedSkills.some((skill) => skill.skillId === skillId);
    setValue(
      "skills",
      exists
        ? selectedSkills.filter((skill) => skill.skillId !== skillId)
        : [...selectedSkills, { skillId, requirementType: "required" }],
      { shouldDirty: true },
    );
  }

  const submit = (values: JobFormValues) =>
    startTransition(async () => {
      const result = await saveJobAction(values);
      setStatus(result.message);
      if (result.ok && result.id)
        router.replace(`/employer/jobs/${result.id}/edit`);
    });

  return (
    <form className="space-y-6" onSubmit={handleSubmit(submit)}>
      <section className="rounded-[12px] border border-stone-200 bg-[#fffdf9] p-6 shadow-sm">
        <h2 className="text-lg font-semibold">Role essentials</h2>
        <div className="mt-5 grid gap-5 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <Field
              error={errors.title?.message}
              htmlFor="title"
              label="Job title"
            >
              <Input id="title" {...register("title")} />
            </Field>
          </div>
          <div className="sm:col-span-2">
            <Field
              error={errors.summary?.message}
              htmlFor="summary"
              label="Short summary"
            >
              <Textarea id="summary" rows={3} {...register("summary")} />
            </Field>
          </div>
          <div className="sm:col-span-2">
            <Field
              error={errors.description?.message}
              htmlFor="description"
              label="Full description"
            >
              <Textarea
                id="description"
                rows={10}
                {...register("description")}
              />
            </Field>
          </div>
          <div>
            <Field
              error={errors.responsibilitiesText?.message}
              hint="One item per line."
              htmlFor="responsibilities"
              label="Responsibilities"
            >
              <Textarea
                id="responsibilities"
                rows={7}
                {...register("responsibilitiesText")}
              />
            </Field>
          </div>
          <div>
            <Field
              error={errors.requirementsText?.message}
              hint="One item per line."
              htmlFor="requirements"
              label="Requirements"
            >
              <Textarea
                id="requirements"
                rows={7}
                {...register("requirementsText")}
              />
            </Field>
          </div>
        </div>
      </section>
      <section className="rounded-[12px] border border-stone-200 bg-[#fffdf9] p-6 shadow-sm">
        <h2 className="text-lg font-semibold">Location and conditions</h2>
        <div className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          <Field htmlFor="city" label="City">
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
          <Field htmlFor="workMode" label="Work mode">
            <Select id="workMode" {...register("workMode")}>
              <option value="remote">Remote</option>
              <option value="hybrid">Hybrid</option>
              <option value="on_site">On-site</option>
            </Select>
          </Field>
          <Field htmlFor="employmentType" label="Employment type">
            <Select id="employmentType" {...register("employmentType")}>
              <option value="full_time">Full-time</option>
              <option value="part_time">Part-time</option>
              <option value="contract">Contract</option>
              <option value="temporary">Temporary</option>
              <option value="internship">Internship</option>
            </Select>
          </Field>
          <Field htmlFor="experienceLevel" label="Experience level">
            <Select id="experienceLevel" {...register("experienceLevel")}>
              <option value="entry">Entry</option>
              <option value="mid">Mid</option>
              <option value="senior">Senior</option>
              <option value="lead">Lead</option>
              <option value="executive">Executive</option>
            </Select>
          </Field>
          <Field
            error={errors.industry?.message}
            htmlFor="industry"
            label="Industry"
          >
            <Input id="industry" {...register("industry")} />
          </Field>
          <Field htmlFor="salaryMin" label="Minimum salary">
            <Input
              id="salaryMin"
              min={0}
              type="number"
              {...register("salaryMin")}
            />
          </Field>
          <Field
            error={errors.salaryMax?.message}
            htmlFor="salaryMax"
            label="Maximum salary"
          >
            <Input
              id="salaryMax"
              min={0}
              type="number"
              {...register("salaryMax")}
            />
          </Field>
          <Field htmlFor="salaryCurrency" label="Currency">
            <Input
              id="salaryCurrency"
              maxLength={3}
              {...register("salaryCurrency")}
            />
          </Field>
        </div>
        <label className="mt-5 flex items-center gap-3 text-sm font-medium">
          <input
            className="accent-teal-800"
            type="checkbox"
            {...register("salaryVisible")}
          />{" "}
          Show salary publicly
        </label>
      </section>
      <section className="rounded-[12px] border border-stone-200 bg-[#fffdf9] p-6 shadow-sm">
        <h2 className="text-lg font-semibold">Skills and screening</h2>
        <div className="mt-4 flex flex-wrap gap-2">
          {skills.map((skill) => {
            const selected = selectedSkills.some(
              (item) => item.skillId === skill.id,
            );
            return (
              <button
                className={
                  selected
                    ? "rounded-full border border-teal-700 bg-teal-50 px-3 py-2 text-sm font-semibold text-teal-900"
                    : "rounded-full border border-stone-300 px-3 py-2 text-sm text-stone-600"
                }
                key={skill.id}
                onClick={() => toggleSkill(skill.id)}
                type="button"
              >
                {skill.name}
              </button>
            );
          })}
        </div>
        <div className="mt-6">
          <Field
            hint="Optional. One required question per line."
            htmlFor="screening"
            label="Screening questions"
          >
            <Textarea
              id="screening"
              rows={5}
              {...register("screeningQuestionsText")}
            />
          </Field>
        </div>
      </section>
      {status ? (
        <p className="text-sm text-stone-700" role="status">
          {status}
        </p>
      ) : null}
      <div className="flex items-center gap-3">
        <Button disabled={pending} type="submit">
          {pending
            ? "Saving…"
            : defaultValues.id
              ? "Save changes"
              : "Create draft"}
        </Button>
        <span className="text-sm text-stone-500">
          Publishing is a separate review-aware action.
        </span>
      </div>
    </form>
  );
}

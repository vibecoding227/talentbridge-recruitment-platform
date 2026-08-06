"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Plus, Trash2 } from "lucide-react";
import { useState, useTransition } from "react";
import {
  useFieldArray,
  useForm,
  useWatch,
  type Resolver,
} from "react-hook-form";

import { saveCandidateProfileAction } from "@/app/actions/candidate-profile";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import {
  candidateProfileFormSchema,
  type CandidateProfileFormValues,
} from "@/lib/candidate/schemas";
import type { SkillOption } from "@/lib/candidate/queries";

const workModes = [
  ["remote", "Remote"],
  ["hybrid", "Hybrid"],
  ["on_site", "On-site"],
] as const;
const employmentTypes = [
  ["full_time", "Full-time"],
  ["part_time", "Part-time"],
  ["contract", "Contract"],
  ["temporary", "Temporary"],
  ["internship", "Internship"],
] as const;

function splitList(value: string) {
  return [
    ...new Set(
      value
        .split(",")
        .map((item) => item.trim())
        .filter(Boolean),
    ),
  ];
}

function Section({
  title,
  description,
  children,
}: {
  title: string;
  description: string;
  children: React.ReactNode;
}) {
  return (
    <section className="rounded-[12px] border border-stone-200 bg-[#fffdf9] p-5 shadow-sm sm:p-7">
      <div className="mb-6 border-b border-stone-200 pb-5">
        <h2 className="text-lg font-semibold">{title}</h2>
        <p className="mt-1 text-sm leading-6 text-stone-600">{description}</p>
      </div>
      {children}
    </section>
  );
}

export function CandidateProfileForm({
  defaultValues,
  skillOptions,
}: {
  defaultValues: CandidateProfileFormValues;
  skillOptions: SkillOption[];
}) {
  const [pending, startTransition] = useTransition();
  const [status, setStatus] = useState<{ ok: boolean; message: string } | null>(
    null,
  );
  const {
    register,
    control,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<CandidateProfileFormValues>({
    defaultValues,
    resolver: zodResolver(
      candidateProfileFormSchema,
    ) as Resolver<CandidateProfileFormValues>,
  });
  const experiences = useFieldArray({ control, name: "experiences" });
  const education = useFieldArray({ control, name: "education" });
  const languages = useFieldArray({ control, name: "languages" });
  const selectedSkills = useWatch({ control, name: "skills" });
  const watched = useWatch({ control });
  const completenessItems = [
    watched.fullName,
    watched.headline,
    watched.professionalSummary,
    watched.experiences?.length,
    watched.education?.length,
    watched.skills?.length,
    watched.languages?.length,
    watched.preferredRolesText,
    watched.workModePreferences?.length,
    watched.preferredLocationsText,
  ];
  const completeness = Math.round(
    (completenessItems.filter(Boolean).length / completenessItems.length) * 100,
  );

  function toggleSkill(skillId: string) {
    const current = selectedSkills ?? [];
    const existing = current.some((skill) => skill.skillId === skillId);
    setValue(
      "skills",
      existing
        ? current.filter((skill) => skill.skillId !== skillId)
        : [
            ...current,
            { skillId, proficiency: "intermediate", yearsExperience: 1 },
          ],
      { shouldValidate: true, shouldDirty: true },
    );
  }

  const onSubmit = (value: CandidateProfileFormValues) => {
    setStatus(null);
    startTransition(async () => {
      const result = await saveCandidateProfileAction({
        ...value,
        preferredRoles: splitList(value.preferredRolesText),
        preferredLocations: splitList(value.preferredLocationsText),
      });
      setStatus(result);
    });
  };

  return (
    <form className="space-y-6" onSubmit={handleSubmit(onSubmit)}>
      <div className="rounded-[12px] border border-teal-200 bg-teal-50 p-4">
        <div className="flex items-center justify-between gap-4 text-sm font-semibold text-teal-950">
          <span>Profile completeness</span>
          <span>{completeness}%</span>
        </div>
        <div className="mt-3 h-2 overflow-hidden rounded-full bg-teal-100">
          <div
            className="h-full rounded-full bg-teal-700 transition-all"
            style={{ width: `${completeness}%` }}
          />
        </div>
      </div>

      <Section
        title="Professional identity"
        description="The essentials employers see when you apply."
      >
        <div className="grid gap-5 sm:grid-cols-2">
          <Field
            error={errors.fullName?.message}
            htmlFor="fullName"
            label="Full name"
          >
            <Input id="fullName" {...register("fullName")} />
          </Field>
          <Field error={errors.phone?.message} htmlFor="phone" label="Phone">
            <Input id="phone" {...register("phone")} />
          </Field>
          <Field error={errors.city?.message} htmlFor="city" label="City">
            <Input id="city" {...register("city")} />
          </Field>
          <Field
            error={errors.countryCode?.message}
            hint="Two-letter code, for example LU or DE."
            htmlFor="countryCode"
            label="Country"
          >
            <Input
              id="countryCode"
              maxLength={2}
              {...register("countryCode")}
            />
          </Field>
          <div className="sm:col-span-2">
            <Field
              error={errors.headline?.message}
              htmlFor="headline"
              label="Professional headline"
            >
              <Input
                id="headline"
                placeholder="Senior product designer for complex B2B tools"
                {...register("headline")}
              />
            </Field>
          </div>
          <div className="sm:col-span-2">
            <Field
              error={errors.professionalSummary?.message}
              htmlFor="professionalSummary"
              label="Professional summary"
            >
              <Textarea
                id="professionalSummary"
                rows={6}
                {...register("professionalSummary")}
              />
            </Field>
          </div>
        </div>
      </Section>

      <Section
        title="Experience"
        description="Add the work that best explains your current strengths."
      >
        <div className="space-y-5">
          {experiences.fields.map((field, index) => (
            <div
              className="rounded-[10px] border border-stone-200 bg-stone-50 p-4"
              key={field.id}
            >
              <div className="mb-4 flex justify-between">
                <p className="font-semibold">Role {index + 1}</p>
                <Button
                  aria-label={`Remove role ${index + 1}`}
                  onClick={() => experiences.remove(index)}
                  size="sm"
                  type="button"
                  variant="ghost"
                >
                  <Trash2 className="size-4" />
                </Button>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <Field htmlFor={`jobTitle-${index}`} label="Job title">
                  <Input
                    id={`jobTitle-${index}`}
                    {...register(`experiences.${index}.jobTitle`)}
                  />
                </Field>
                <Field htmlFor={`employer-${index}`} label="Employer">
                  <Input
                    id={`employer-${index}`}
                    {...register(`experiences.${index}.employerName`)}
                  />
                </Field>
                <Field htmlFor={`start-${index}`} label="Start date">
                  <Input
                    id={`start-${index}`}
                    type="date"
                    {...register(`experiences.${index}.startedOn`)}
                  />
                </Field>
                <Field htmlFor={`end-${index}`} label="End date">
                  <Input
                    id={`end-${index}`}
                    type="date"
                    {...register(`experiences.${index}.endedOn`)}
                  />
                </Field>
                <label className="flex items-center gap-2 text-sm font-medium sm:col-span-2">
                  <input
                    type="checkbox"
                    {...register(`experiences.${index}.isCurrent`)}
                  />{" "}
                  I currently work here
                </label>
                <div className="sm:col-span-2">
                  <Field
                    htmlFor={`experience-description-${index}`}
                    label="Highlights"
                  >
                    <Textarea
                      id={`experience-description-${index}`}
                      rows={4}
                      {...register(`experiences.${index}.description`)}
                    />
                  </Field>
                </div>
              </div>
            </div>
          ))}
          <Button
            onClick={() =>
              experiences.append({
                employerName: "",
                jobTitle: "",
                city: "",
                countryCode: "",
                startedOn: "",
                endedOn: "",
                isCurrent: false,
                description: "",
              })
            }
            type="button"
            variant="secondary"
          >
            <Plus className="size-4" /> Add experience
          </Button>
        </div>
      </Section>

      <Section
        title="Education"
        description="Include formal education or substantial professional qualifications."
      >
        <div className="space-y-5">
          {education.fields.map((field, index) => (
            <div
              className="rounded-[10px] border border-stone-200 bg-stone-50 p-4"
              key={field.id}
            >
              <div className="mb-4 flex justify-between">
                <p className="font-semibold">Education {index + 1}</p>
                <Button
                  aria-label={`Remove education ${index + 1}`}
                  onClick={() => education.remove(index)}
                  size="sm"
                  type="button"
                  variant="ghost"
                >
                  <Trash2 className="size-4" />
                </Button>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <Field htmlFor={`institution-${index}`} label="Institution">
                  <Input
                    id={`institution-${index}`}
                    {...register(`education.${index}.institution`)}
                  />
                </Field>
                <Field htmlFor={`qualification-${index}`} label="Qualification">
                  <Input
                    id={`qualification-${index}`}
                    {...register(`education.${index}.qualification`)}
                  />
                </Field>
                <Field htmlFor={`field-${index}`} label="Field of study">
                  <Input
                    id={`field-${index}`}
                    {...register(`education.${index}.fieldOfStudy`)}
                  />
                </Field>
                <Field
                  htmlFor={`education-end-${index}`}
                  label="Completion date"
                >
                  <Input
                    id={`education-end-${index}`}
                    type="date"
                    {...register(`education.${index}.endedOn`)}
                  />
                </Field>
              </div>
            </div>
          ))}
          <Button
            onClick={() =>
              education.append({
                institution: "",
                qualification: "",
                fieldOfStudy: "",
                startedOn: "",
                endedOn: "",
                description: "",
              })
            }
            type="button"
            variant="secondary"
          >
            <Plus className="size-4" /> Add education
          </Button>
        </div>
      </Section>

      <Section
        title="Skills and languages"
        description="Choose focused skills and languages you can use professionally."
      >
        <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
          {skillOptions.map((skill) => {
            const checked = selectedSkills.some(
              (item) => item.skillId === skill.id,
            );
            return (
              <label
                className="flex cursor-pointer items-center gap-2 rounded-[10px] border border-stone-200 p-3 text-sm has-[:checked]:border-teal-700 has-[:checked]:bg-teal-50"
                key={skill.id}
              >
                <input
                  checked={checked}
                  onChange={() => toggleSkill(skill.id)}
                  type="checkbox"
                />{" "}
                {skill.name}
              </label>
            );
          })}
        </div>
        {selectedSkills.length ? (
          <div className="mt-5 grid gap-3 sm:grid-cols-2">
            {selectedSkills.map((item, index) => (
              <div
                className="grid grid-cols-[1fr_100px] gap-2"
                key={item.skillId}
              >
                <Select
                  aria-label={`${skillOptions.find((skill) => skill.id === item.skillId)?.name} proficiency`}
                  {...register(`skills.${index}.proficiency`)}
                >
                  <option value="beginner">Beginner</option>
                  <option value="intermediate">Intermediate</option>
                  <option value="advanced">Advanced</option>
                  <option value="expert">Expert</option>
                </Select>
                <Input
                  aria-label="Years experience"
                  min={0}
                  step="0.5"
                  type="number"
                  {...register(`skills.${index}.yearsExperience`, {
                    valueAsNumber: true,
                  })}
                />
              </div>
            ))}
          </div>
        ) : null}
        <div className="mt-7 space-y-3">
          {languages.fields.map((field, index) => (
            <div className="grid grid-cols-[1fr_1fr_auto] gap-2" key={field.id}>
              <Input
                aria-label={`Language ${index + 1}`}
                placeholder="Language"
                {...register(`languages.${index}.name`)}
              />
              <Select
                aria-label={`Language ${index + 1} proficiency`}
                {...register(`languages.${index}.proficiency`)}
              >
                <option value="basic">Basic</option>
                <option value="conversational">Conversational</option>
                <option value="professional">Professional</option>
                <option value="native">Native</option>
              </Select>
              <Button
                aria-label={`Remove language ${index + 1}`}
                onClick={() => languages.remove(index)}
                size="sm"
                type="button"
                variant="ghost"
              >
                <Trash2 className="size-4" />
              </Button>
            </div>
          ))}
          <Button
            onClick={() =>
              languages.append({ name: "", proficiency: "professional" })
            }
            size="sm"
            type="button"
            variant="secondary"
          >
            <Plus className="size-4" /> Add language
          </Button>
        </div>
      </Section>

      <Section
        title="Job preferences"
        description="Help TalentBridge compare opportunities against what matters to you."
      >
        <div className="space-y-5">
          <Field
            error={errors.preferredRolesText?.message}
            hint="Separate multiple roles with commas."
            htmlFor="preferredRolesText"
            label="Preferred roles"
          >
            <Input
              id="preferredRolesText"
              {...register("preferredRolesText")}
            />
          </Field>
          <fieldset>
            <legend className="mb-2 text-sm font-semibold">Work mode</legend>
            <div className="flex flex-wrap gap-2">
              {workModes.map(([value, label]) => (
                <label
                  className="rounded-[10px] border border-stone-200 bg-white px-3 py-2 text-sm has-[:checked]:border-teal-700 has-[:checked]:bg-teal-50"
                  key={value}
                >
                  <input
                    className="mr-2"
                    type="checkbox"
                    value={value}
                    {...register("workModePreferences")}
                  />
                  {label}
                </label>
              ))}
            </div>
          </fieldset>
          <fieldset>
            <legend className="mb-2 text-sm font-semibold">
              Employment type
            </legend>
            <div className="flex flex-wrap gap-2">
              {employmentTypes.map(([value, label]) => (
                <label
                  className="rounded-[10px] border border-stone-200 bg-white px-3 py-2 text-sm has-[:checked]:border-teal-700 has-[:checked]:bg-teal-50"
                  key={value}
                >
                  <input
                    className="mr-2"
                    type="checkbox"
                    value={value}
                    {...register("employmentPreferences")}
                  />
                  {label}
                </label>
              ))}
            </div>
          </fieldset>
          <Field
            error={errors.preferredLocationsText?.message}
            hint="Separate cities or countries with commas."
            htmlFor="preferredLocationsText"
            label="Preferred locations"
          >
            <Input
              id="preferredLocationsText"
              {...register("preferredLocationsText")}
            />
          </Field>
          <div className="grid gap-4 sm:grid-cols-[1fr_140px]">
            <Field htmlFor="salaryExpectationMin" label="Minimum annual salary">
              <Input
                id="salaryExpectationMin"
                min={0}
                type="number"
                {...register("salaryExpectationMin", { valueAsNumber: true })}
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
        </div>
      </Section>

      {status ? (
        <p
          className={
            status.ok
              ? "rounded-[10px] bg-teal-50 p-4 text-sm text-teal-900"
              : "rounded-[10px] bg-red-50 p-4 text-sm text-red-800"
          }
          role="status"
        >
          {status.message}
        </p>
      ) : null}
      {Object.keys(errors).length ? (
        <p className="text-sm text-red-700" role="alert">
          Some profile sections need attention before saving.
        </p>
      ) : null}
      <div className="sticky bottom-4 flex justify-end rounded-[12px] border border-stone-200 bg-[#fffdf9]/95 p-4 shadow-lg backdrop-blur">
        <Button disabled={pending} size="lg" type="submit">
          {pending ? "Saving…" : "Save professional profile"}
        </Button>
      </div>
    </form>
  );
}

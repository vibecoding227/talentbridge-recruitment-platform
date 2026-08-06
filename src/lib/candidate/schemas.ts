import { z } from "zod";

const optionalText = (maximum: number) =>
  z.string().trim().max(maximum).optional().default("");
const optionalCountry = z
  .string()
  .trim()
  .toUpperCase()
  .refine(
    (value) => value === "" || /^[A-Z]{2}$/.test(value),
    "Use a two-letter country code.",
  );

const experienceSchema = z
  .object({
    employerName: z.string().trim().min(1, "Employer is required.").max(140),
    jobTitle: z.string().trim().min(1, "Job title is required.").max(140),
    city: optionalText(100),
    countryCode: optionalCountry,
    startedOn: z.string().date("Use a valid start date."),
    endedOn: z.string().optional().default(""),
    isCurrent: z.boolean().default(false),
    description: optionalText(2000),
  })
  .refine((value) => value.isCurrent || Boolean(value.endedOn), {
    path: ["endedOn"],
    message: "Add an end date or mark this role as current.",
  })
  .refine(
    (value) =>
      !value.endedOn || new Date(value.endedOn) >= new Date(value.startedOn),
    { path: ["endedOn"], message: "End date cannot be before the start date." },
  );

const educationSchema = z
  .object({
    institution: z.string().trim().min(1, "Institution is required.").max(180),
    qualification: z
      .string()
      .trim()
      .min(1, "Qualification is required.")
      .max(180),
    fieldOfStudy: optionalText(180),
    startedOn: z.string().optional().default(""),
    endedOn: z.string().optional().default(""),
    description: optionalText(1500),
  })
  .refine(
    (value) =>
      !value.endedOn ||
      !value.startedOn ||
      new Date(value.endedOn) >= new Date(value.startedOn),
    { path: ["endedOn"], message: "End date cannot be before the start date." },
  );

export const candidateProfileSchema = z.object({
  fullName: z.string().trim().min(2, "Enter your full name.").max(100),
  phone: optionalText(40),
  city: optionalText(100),
  countryCode: optionalCountry,
  headline: z
    .string()
    .trim()
    .min(10, "Add a more descriptive headline.")
    .max(140),
  professionalSummary: z
    .string()
    .trim()
    .min(80, "Add at least 80 characters.")
    .max(3000),
  preferredRoles: z.array(z.string().trim().min(2).max(100)).min(1).max(8),
  workModePreferences: z.array(z.enum(["remote", "hybrid", "on_site"])).min(1),
  employmentPreferences: z
    .array(
      z.enum(["full_time", "part_time", "contract", "temporary", "internship"]),
    )
    .min(1),
  preferredLocations: z.array(z.string().trim().min(2).max(100)).min(1).max(10),
  salaryExpectationMin: z.coerce.number().int().min(0).max(1000000).optional(),
  salaryCurrency: z
    .string()
    .trim()
    .toUpperCase()
    .regex(/^[A-Z]{3}$/, "Use an ISO currency code."),
  languages: z
    .array(
      z.object({
        name: z.string().trim().min(2).max(80),
        proficiency: z.enum([
          "basic",
          "conversational",
          "professional",
          "native",
        ]),
      }),
    )
    .max(12),
  experiences: z.array(experienceSchema).max(12),
  education: z.array(educationSchema).max(10),
  skills: z
    .array(
      z.object({
        skillId: z.string().uuid(),
        proficiency: z.enum(["beginner", "intermediate", "advanced", "expert"]),
        yearsExperience: z.coerce.number().min(0).max(60),
      }),
    )
    .min(1)
    .max(30),
});

export type CandidateProfileInput = z.input<typeof candidateProfileSchema>;
export type CandidateProfileValues = z.output<typeof candidateProfileSchema>;

export const candidateProfileFormSchema = candidateProfileSchema
  .omit({ preferredRoles: true, preferredLocations: true })
  .extend({
    preferredRolesText: z
      .string()
      .trim()
      .min(2, "Add at least one preferred role."),
    preferredLocationsText: z
      .string()
      .trim()
      .min(2, "Add at least one preferred location."),
  });

export type CandidateProfileFormValues = z.output<
  typeof candidateProfileFormSchema
>;

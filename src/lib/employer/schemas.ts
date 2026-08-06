import { z } from "zod";

const optionalUrl = z
  .string()
  .trim()
  .max(500)
  .refine((value) => !value || /^https:\/\//i.test(value), {
    message: "Use a secure https:// URL.",
  });

export const companySchema = z.object({
  name: z.string().trim().min(2).max(160),
  tagline: z.string().trim().max(180),
  description: z.string().trim().min(80).max(5000),
  industry: z.string().trim().min(2).max(100),
  companySize: z.enum([
    "1-10",
    "11-50",
    "51-200",
    "201-500",
    "501-1000",
    "1000+",
  ]),
  websiteUrl: optionalUrl,
  city: z.string().trim().max(100),
  countryCode: z
    .string()
    .trim()
    .toUpperCase()
    .regex(/^[A-Z]{2}$/),
  isPublic: z.boolean(),
  employerJobTitle: z.string().trim().max(140),
});

export type CompanyFormValues = z.infer<typeof companySchema>;

const optionalSalary = z.preprocess(
  (value) => (value === "" || value === null ? undefined : Number(value)),
  z.number().int().min(0).max(10_000_000).optional(),
);

export const jobSchema = z
  .object({
    id: z.string().uuid().optional(),
    title: z.string().trim().min(2).max(160),
    summary: z.string().trim().min(20).max(400),
    description: z.string().trim().min(100).max(12000),
    responsibilitiesText: z.string().trim().min(10).max(4000),
    requirementsText: z.string().trim().min(10).max(4000),
    city: z.string().trim().max(100),
    countryCode: z
      .string()
      .trim()
      .toUpperCase()
      .regex(/^[A-Z]{2}$/),
    workMode: z.enum(["remote", "hybrid", "on_site"]),
    employmentType: z.enum([
      "full_time",
      "part_time",
      "contract",
      "temporary",
      "internship",
    ]),
    experienceLevel: z.enum(["entry", "mid", "senior", "lead", "executive"]),
    industry: z.string().trim().min(2).max(100),
    salaryMin: optionalSalary,
    salaryMax: optionalSalary,
    salaryCurrency: z
      .string()
      .trim()
      .toUpperCase()
      .regex(/^[A-Z]{3}$/),
    salaryVisible: z.boolean(),
    screeningQuestionsText: z.string().trim().max(2000),
    skills: z
      .array(
        z.object({
          skillId: z.string().uuid(),
          requirementType: z.enum(["required", "preferred"]),
        }),
      )
      .max(20),
  })
  .refine(
    (value) =>
      value.salaryMin === undefined ||
      value.salaryMax === undefined ||
      value.salaryMax >= value.salaryMin,
    {
      message: "Maximum salary must be at least the minimum.",
      path: ["salaryMax"],
    },
  );

export type JobFormValues = z.infer<typeof jobSchema>;

export function lines(value: string) {
  return value
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);
}

export function slugify(value: string) {
  return value
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "")
    .slice(0, 140);
}

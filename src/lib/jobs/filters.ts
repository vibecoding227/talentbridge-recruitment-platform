import { z } from "zod";

const workModes = z.enum(["remote", "hybrid", "on_site"]);
const employmentTypes = z.enum([
  "full_time",
  "part_time",
  "contract",
  "temporary",
  "internship",
]);
const experienceLevels = z.enum([
  "entry",
  "mid",
  "senior",
  "lead",
  "executive",
]);
const sorts = z.enum(["newest", "relevance", "salary"]);

function values(value: string | string[] | undefined) {
  if (!value) return [];
  return (Array.isArray(value) ? value : [value])
    .flatMap((item) => item.split(","))
    .filter(Boolean);
}

const text = (value: string | string[] | undefined) =>
  (Array.isArray(value) ? value[0] : value)?.trim() || undefined;

export type RawJobSearchParams = Record<string, string | string[] | undefined>;
export type JobFilters = {
  q?: string;
  location?: string;
  workModes: Array<z.infer<typeof workModes>>;
  employmentTypes: Array<z.infer<typeof employmentTypes>>;
  salaryMin?: number;
  currency?: string;
  experienceLevels: Array<z.infer<typeof experienceLevels>>;
  industries: string[];
  skills: string[];
  postedWithin?: number;
  company?: string;
  sort: z.infer<typeof sorts>;
  page: number;
};

export function parseJobFilters(params: RawJobSearchParams): JobFilters {
  const salaryMin = z.coerce
    .number()
    .int()
    .min(0)
    .safeParse(text(params.salaryMin));
  const postedWithin = z.coerce
    .number()
    .int()
    .positive()
    .max(365)
    .safeParse(text(params.postedWithin));
  const page = z.coerce.number().int().positive().safeParse(text(params.page));
  const sort = sorts.safeParse(text(params.sort));

  return {
    q: text(params.q)?.slice(0, 120),
    location: text(params.location)?.slice(0, 120),
    workModes: values(params.workMode).flatMap((item) => {
      const result = workModes.safeParse(item);
      return result.success ? [result.data] : [];
    }),
    employmentTypes: values(params.employmentType).flatMap((item) => {
      const result = employmentTypes.safeParse(item);
      return result.success ? [result.data] : [];
    }),
    salaryMin: salaryMin.success ? salaryMin.data : undefined,
    currency: /^[A-Z]{3}$/.test(text(params.currency) ?? "")
      ? text(params.currency)
      : undefined,
    experienceLevels: values(params.experience).flatMap((item) => {
      const result = experienceLevels.safeParse(item);
      return result.success ? [result.data] : [];
    }),
    industries: values(params.industry).map((item) => item.slice(0, 100)),
    skills: values(params.skills).map((item) => item.slice(0, 100)),
    postedWithin: postedWithin.success ? postedWithin.data : undefined,
    company: text(params.company)?.slice(0, 120),
    sort: sort.success ? sort.data : text(params.q) ? "relevance" : "newest",
    page: page.success ? page.data : 1,
  };
}

export function jobFiltersToSearchParams(
  filters: JobFilters,
  overrides: Partial<JobFilters> = {},
) {
  const value = { ...filters, ...overrides };
  const params = new URLSearchParams();
  if (value.q) params.set("q", value.q);
  if (value.location) params.set("location", value.location);
  value.workModes.forEach((item) => params.append("workMode", item));
  value.employmentTypes.forEach((item) =>
    params.append("employmentType", item),
  );
  if (value.salaryMin !== undefined)
    params.set("salaryMin", String(value.salaryMin));
  if (value.currency) params.set("currency", value.currency);
  value.experienceLevels.forEach((item) => params.append("experience", item));
  value.industries.forEach((item) => params.append("industry", item));
  value.skills.forEach((item) => params.append("skills", item));
  if (value.postedWithin)
    params.set("postedWithin", String(value.postedWithin));
  if (value.company) params.set("company", value.company);
  if (value.sort !== "newest") params.set("sort", value.sort);
  if (value.page > 1) params.set("page", String(value.page));
  return params;
}

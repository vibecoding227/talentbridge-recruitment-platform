import { describe, expect, it } from "vitest";

import { jobSchema, lines, slugify } from "@/lib/employer/schemas";

describe("employer schemas", () => {
  it("creates stable URL slugs", () => {
    expect(slugify("Senior Développeur — Europe")).toBe(
      "senior-developpeur-europe",
    );
  });

  it("normalises line-based job content", () => {
    expect(lines(" Own delivery \n\n Work with design ")).toEqual([
      "Own delivery",
      "Work with design",
    ]);
  });

  it("rejects an inverted salary range", () => {
    const result = jobSchema.safeParse({
      title: "Product Engineer",
      summary: "Build reliable hiring products for Europe.",
      description: "A".repeat(120),
      responsibilitiesText: "Own product delivery",
      requirementsText: "Strong TypeScript experience",
      city: "Luxembourg",
      countryCode: "LU",
      workMode: "hybrid",
      employmentType: "full_time",
      experienceLevel: "senior",
      industry: "Technology",
      salaryMin: 90000,
      salaryMax: 70000,
      salaryCurrency: "EUR",
      salaryVisible: true,
      screeningQuestionsText: "",
      skills: [],
    });
    expect(result.success).toBe(false);
  });
});

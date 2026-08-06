import { describe, expect, it } from "vitest";

import { jobFiltersToSearchParams, parseJobFilters } from "./filters";

describe("job filters", () => {
  it("parses supported URL-backed filters and discards invalid values", () => {
    const filters = parseJobFilters({
      q: " TypeScript ",
      workMode: ["remote", "invalid"],
      salaryMin: "65000",
      currency: "EUR",
      experience: "senior",
      page: "2",
    });
    expect(filters).toMatchObject({
      q: "TypeScript",
      workModes: ["remote"],
      salaryMin: 65000,
      currency: "EUR",
      experienceLevels: ["senior"],
      page: 2,
    });
  });

  it("round-trips shareable filters", () => {
    const filters = parseJobFilters({
      q: "designer",
      workMode: ["hybrid", "remote"],
      skills: "figma",
      sort: "salary",
    });
    const parsedAgain = parseJobFilters(
      Object.fromEntries(jobFiltersToSearchParams(filters)),
    );
    expect(parsedAgain.q).toBe("designer");
    expect(parsedAgain.sort).toBe("salary");
  });

  it("uses safe pagination defaults", () => {
    expect(parseJobFilters({ page: "-10" }).page).toBe(1);
    expect(parseJobFilters({ page: "not-a-number" }).page).toBe(1);
  });
});

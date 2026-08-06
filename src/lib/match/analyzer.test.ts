import { describe, expect, it } from "vitest";

import {
  DeterministicMatchAnalyzer,
  type MatchInput,
} from "@/lib/match/analyzer";

const perfect: MatchInput = {
  candidate: {
    skills: ["TypeScript", "PostgreSQL"],
    experienceYears: 6,
    preferredLocations: ["Luxembourg"],
    workModes: ["hybrid"],
    text: "typescript postgresql platform architecture delivery",
    hasSummary: true,
  },
  job: {
    requiredSkills: ["TypeScript"],
    preferredSkills: ["PostgreSQL"],
    experienceLevel: "senior",
    city: "Luxembourg",
    countryCode: "LU",
    workMode: "hybrid",
    text: "typescript postgresql platform architecture delivery",
  },
};

describe("DeterministicMatchAnalyzer", () => {
  it("applies the approved 45/20/20/15 weights", () => {
    const result = new DeterministicMatchAnalyzer().analyze(perfect);
    expect(result.breakdown).toEqual({
      skills: 45,
      experience: 20,
      locationAndWorkMode: 20,
      keywords: 15,
    });
    expect(result.score).toBe(100);
  });

  it("always returns a bounded score and missing requirements", () => {
    const result = new DeterministicMatchAnalyzer().analyze({
      ...perfect,
      candidate: {
        ...perfect.candidate,
        skills: [],
        experienceYears: 0,
        preferredLocations: [],
        workModes: [],
        text: "",
        hasSummary: false,
      },
    });
    expect(result.score).toBeGreaterThanOrEqual(0);
    expect(result.score).toBeLessThanOrEqual(100);
    expect(result.missingRequirements).toContain("typescript");
    expect(result.confidenceWarning).toBeTruthy();
  });

  it("is stable for identical inputs", () => {
    const analyzer = new DeterministicMatchAnalyzer();
    expect(analyzer.analyze(perfect)).toEqual(analyzer.analyze(perfect));
  });
});

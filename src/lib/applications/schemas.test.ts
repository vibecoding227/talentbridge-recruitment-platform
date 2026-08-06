import { describe, expect, it } from "vitest";

import {
  applicationFormSchema,
  employerTransitions,
} from "@/lib/applications/schemas";

describe("application rules", () => {
  it("requires privacy confirmation before submission", () => {
    const result = applicationFormSchema.safeParse({
      jobId: "11111111-1111-4111-8111-111111111111",
      cvDocumentId: "22222222-2222-4222-8222-222222222222",
      coverMessage: "I would like to contribute to this role.",
      screeningAnswers: [],
      privacyAcknowledged: false,
    });
    expect(result.success).toBe(false);
  });

  it("keeps terminal stages terminal", () => {
    expect(employerTransitions.hired).toEqual([]);
    expect(employerTransitions.rejected).toEqual([]);
    expect(employerTransitions.withdrawn).toEqual([]);
  });

  it("does not permit skipping from submitted to hired", () => {
    expect(employerTransitions.submitted).not.toContain("hired");
  });
});

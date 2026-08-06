import { describe, expect, it } from "vitest";

import { computeEmployerAnalytics } from "@/lib/analytics/employer";

describe("computeEmployerAnalytics", () => {
  it("calculates useful pipeline metrics without cross-company inputs", () => {
    const result = computeEmployerAnalytics(
      [
        { id: "one", title: "Engineer", status: "published" },
        { id: "two", title: "Designer", status: "closed" },
      ],
      [
        {
          job_id: "one",
          current_stage: "submitted",
          submitted_at: "2026-01-01",
        },
        {
          job_id: "one",
          current_stage: "interview",
          submitted_at: "2026-01-02",
        },
        { job_id: "two", current_stage: "hired", submitted_at: "2026-01-03" },
      ],
    );
    expect(result.activeJobs).toBe(1);
    expect(result.totalApplications).toBe(3);
    expect(result.progressedRate).toBe(67);
    expect(result.hires).toBe(1);
    expect(result.perJob[0]).toMatchObject({ id: "one", count: 2 });
  });
});

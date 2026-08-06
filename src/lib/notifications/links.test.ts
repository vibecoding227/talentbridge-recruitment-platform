import { describe, expect, it } from "vitest";

import { notificationHref } from "@/lib/notifications/links";

describe("notificationHref", () => {
  it("derives role-scoped application links", () => {
    expect(
      notificationHref(
        { resource_type: "application", resource_id: "abc" },
        "employer",
      ),
    ).toBe("/employer/applications/abc");
  });

  it("never accepts a stored arbitrary URL", () => {
    expect(
      notificationHref(
        { resource_type: "https://attacker.example", resource_id: "abc" },
        "candidate",
      ),
    ).toBe("/candidate/notifications");
  });

  it("uses a verified job slug when available", () => {
    expect(
      notificationHref(
        { resource_type: "job", resource_id: "abc" },
        "candidate",
        "product-engineer",
      ),
    ).toBe("/jobs/product-engineer");
  });
});

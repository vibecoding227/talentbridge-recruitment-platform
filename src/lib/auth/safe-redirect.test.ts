import { describe, expect, it } from "vitest";

import { safeRedirectPath } from "./safe-redirect";

describe("safeRedirectPath", () => {
  it("keeps internal paths", () => {
    expect(safeRedirectPath("/candidate/dashboard?welcome=1")).toBe(
      "/candidate/dashboard?welcome=1",
    );
  });

  it.each([
    "https://evil.example",
    "//evil.example",
    "/%2f%2fevil.example",
    "/\\evil.example",
    "javascript:alert(1)",
  ])("rejects unsafe redirects: %s", (value) => {
    expect(safeRedirectPath(value, "/sign-in")).toBe("/sign-in");
  });
});

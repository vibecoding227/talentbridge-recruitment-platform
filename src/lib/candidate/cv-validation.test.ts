import { describe, expect, it } from "vitest";

import { safeDownloadName, validateCvFile } from "./cv-validation";

describe("CV validation", () => {
  it("accepts a PDF with matching MIME, extension and signature", async () => {
    const file = new File(
      [new TextEncoder().encode("%PDF-1.7 test")],
      "profile.pdf",
      { type: "application/pdf" },
    );
    expect((await validateCvFile(file)).ok).toBe(true);
  });

  it("rejects a spoofed PDF", async () => {
    const file = new File(["plain text"], "profile.pdf", {
      type: "application/pdf",
    });
    expect(await validateCvFile(file)).toEqual({
      ok: false,
      message: "The selected file is not a valid PDF.",
    });
  });

  it("sanitizes download names", () => {
    expect(safeDownloadName('resume\r\n".pdf')).toBe("resume___.pdf");
  });
});

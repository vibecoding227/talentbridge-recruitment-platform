const PDF_MIME = "application/pdf";
const DOCX_MIME =
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document";
const MAX_BYTES = 5 * 1024 * 1024;

export type CvValidationResult =
  | {
      ok: true;
      bytes: Uint8Array;
      mimeType: typeof PDF_MIME | typeof DOCX_MIME;
      extension: "pdf" | "docx";
    }
  | { ok: false; message: string };

export async function validateCvFile(file: File): Promise<CvValidationResult> {
  if (!file.size) return { ok: false, message: "Choose a non-empty CV file." };
  if (file.size > MAX_BYTES)
    return { ok: false, message: "CV files must be 5 MB or smaller." };

  const lowerName = file.name.toLowerCase();
  const isPdf = file.type === PDF_MIME && lowerName.endsWith(".pdf");
  const isDocx = file.type === DOCX_MIME && lowerName.endsWith(".docx");
  if (!isPdf && !isDocx)
    return { ok: false, message: "Upload a PDF or DOCX file." };

  const bytes = new Uint8Array(await file.arrayBuffer());
  const pdfSignature =
    bytes.length >= 5 && String.fromCharCode(...bytes.slice(0, 5)) === "%PDF-";
  const zipSignature =
    bytes.length >= 4 &&
    bytes[0] === 0x50 &&
    bytes[1] === 0x4b &&
    [0x03, 0x05, 0x07].includes(bytes[2]);

  if (isPdf && !pdfSignature)
    return { ok: false, message: "The selected file is not a valid PDF." };
  if (isDocx && !zipSignature)
    return {
      ok: false,
      message: "The selected file is not a valid DOCX archive.",
    };

  return {
    ok: true,
    bytes,
    mimeType: isPdf ? PDF_MIME : DOCX_MIME,
    extension: isPdf ? "pdf" : "docx",
  };
}

export function safeDownloadName(value: string) {
  return (
    value.replace(/[^a-zA-Z0-9._ -]/g, "_").slice(0, 180) || "candidate-cv"
  );
}

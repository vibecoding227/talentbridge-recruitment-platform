import { z } from "zod";

export const applicationFormSchema = z.object({
  jobId: z.string().uuid(),
  cvDocumentId: z.string().uuid("Select a CV."),
  coverMessage: z.string().trim().min(20).max(3000),
  screeningAnswers: z.array(
    z.object({
      questionId: z.string().uuid(),
      answer: z.string().trim().max(2000),
    }),
  ),
  privacyAcknowledged: z.boolean().refine(Boolean, {
    message: "Confirm the privacy disclosure before submitting.",
  }),
});

export type ApplicationFormValues = z.infer<typeof applicationFormSchema>;

export const applicationStages = [
  "submitted",
  "reviewing",
  "shortlisted",
  "interview",
  "offer",
  "hired",
  "rejected",
  "withdrawn",
] as const;

export type ApplicationStage = (typeof applicationStages)[number];

export const employerTransitions: Record<ApplicationStage, ApplicationStage[]> =
  {
    submitted: ["reviewing", "shortlisted", "rejected"],
    reviewing: ["shortlisted", "interview", "rejected"],
    shortlisted: ["interview", "rejected"],
    interview: ["offer", "rejected"],
    offer: ["hired", "rejected"],
    hired: [],
    rejected: [],
    withdrawn: [],
  };

export const employerNoteSchema = z.string().trim().min(1).max(3000);

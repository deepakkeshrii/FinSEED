import { z } from "zod";

export const createJournalEntrySchema = z.object({
  tradeId: z.string().uuid().optional(),
  thesis: z.string().trim().min(1).max(2000),
  expectation: z.string().trim().min(1).max(2000),
  riskPlan: z.string().trim().min(1).max(2000),
  exitReasoning: z.string().trim().max(2000).optional(),
  outcome: z.string().trim().max(2000).optional(),
  lessonsLearned: z.string().trim().max(2000).optional(),
});
export type CreateJournalEntryInput = z.infer<typeof createJournalEntrySchema>;

export const updateJournalEntrySchema = z.object({
  exitReasoning: z.string().trim().max(2000).optional(),
  outcome: z.string().trim().max(2000).optional(),
  lessonsLearned: z.string().trim().max(2000).optional(),
});
export type UpdateJournalEntryInput = z.infer<typeof updateJournalEntrySchema>;

export interface JournalEntrySnapshot {
  id: string;
  tradeId: string | null;
  thesis: string;
  expectation: string;
  riskPlan: string;
  exitReasoning: string | null;
  outcome: string | null;
  lessonsLearned: string | null;
  createdAt: string;
}

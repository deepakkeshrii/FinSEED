import { z } from "zod";

export const LessonProgressStatus = {
  NOT_STARTED: "not_started",
  IN_PROGRESS: "in_progress",
  COMPLETED: "completed",
} as const;
export type LessonProgressStatus = (typeof LessonProgressStatus)[keyof typeof LessonProgressStatus];

export const updateLessonProgressSchema = z.object({
  status: z.enum(["not_started", "in_progress", "completed"]),
});
export type UpdateLessonProgressInput = z.infer<typeof updateLessonProgressSchema>;

export interface LessonProgressSnapshot {
  lessonSlug: string;
  status: LessonProgressStatus;
  completedAt: string | null;
  updatedAt: string;
}

export const submitQuizSchema = z.object({
  answers: z
    .array(
      z.object({
        questionIndex: z.number().int().min(0),
        optionIndex: z.number().int().min(0),
      }),
    )
    .min(1),
});
export type SubmitQuizInput = z.infer<typeof submitQuizSchema>;

export interface QuizQuestionResult {
  questionIndex: number;
  selectedOptionIndex: number;
  correctOptionIndex: number;
  isCorrect: boolean;
  explanation: string;
}

export interface QuizResult {
  lessonSlug: string;
  score: number;
  totalQuestions: number;
  results: QuizQuestionResult[];
}

import { z } from "zod";

export const QuizDifficulty = {
  BEGINNER: "beginner",
  INTERMEDIATE: "intermediate",
  ADVANCED: "advanced",
} as const;
export type QuizDifficulty = (typeof QuizDifficulty)[keyof typeof QuizDifficulty];

/** A quiz's `scopeType` is always `"topic"` today — a course-level assessment. Kept as an
 * explicit union (not a bare string) so a future scope kind is a deliberate, typed addition. */
export const QuizScopeType = {
  TOPIC: "topic",
} as const;
export type QuizScopeType = (typeof QuizScopeType)[keyof typeof QuizScopeType];

/** List view: no questions/options, just enough to let a learner choose a quiz. */
export interface QuizSummary {
  id: string;
  title: string;
  description: string;
  scopeType: QuizScopeType;
  scopeId: string;
  difficulty: QuizDifficulty;
  questionCount: number;
}

/** Detail view for taking a quiz: options are present, `isCorrect` is never sent to the client. */
export interface QuizOptionForLearner {
  id: string;
  text: string;
}

export interface QuizQuestionForLearner {
  id: string;
  question: string;
  options: QuizOptionForLearner[];
}

export interface QuizDetail {
  id: string;
  title: string;
  description: string;
  difficulty: QuizDifficulty;
  questions: QuizQuestionForLearner[];
}

export const submitAssessmentAttemptSchema = z.object({
  answers: z
    .array(
      z.object({
        questionId: z.string().uuid(),
        optionId: z.string().uuid(),
      }),
    )
    .min(1),
});
export type SubmitAssessmentAttemptInput = z.infer<typeof submitAssessmentAttemptSchema>;

export interface AssessmentAnswerResult {
  questionId: string;
  question: string;
  selectedOptionId: string;
  isCorrect: boolean;
  correctOptionId: string;
  explanation: string;
  /** Set when the question is tied to a specific lesson a wrong answer should send the learner
   * back to — the "remediation link" into the Learning Academy named in ARCHITECTURE.md §3. */
  remediationLessonSlug: string | null;
}

export interface AssessmentAttemptResult {
  attemptId: string;
  quizId: string;
  score: number;
  totalQuestions: number;
  answers: AssessmentAnswerResult[];
}

export interface AssessmentAttemptSummary {
  id: string;
  quizId: string;
  quizTitle: string;
  difficulty: QuizDifficulty;
  score: number;
  totalQuestions: number;
  createdAt: string;
}

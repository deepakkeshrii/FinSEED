/**
 * DashboardModule's response contract. ARCHITECTURE.md §8: every field here is independently
 * named and carries its own `methodology` string. There is no field named `score` or
 * `readiness`, and nothing here is a weighted blend of the others — that's a structural choice,
 * not just a UI convention, so a future change can't quietly introduce a composite number
 * without editing this type (and ARCHITECTURE.md) first.
 */
export interface KnowledgeCoverage {
  completedLessons: number;
  totalLessons: number;
  percentComplete: number;
  methodology: string;
}

export interface QuizAccuracyByDifficulty {
  difficulty: string;
  attempts: number;
  averageScorePercent: number | null;
}

export interface QuizAccuracy {
  lessonKnowledgeChecks: {
    attempts: number;
    averageScorePercent: number | null;
    methodology: string;
  };
  standaloneAssessments: {
    attempts: number;
    averageScorePercent: number | null;
    byDifficulty: QuizAccuracyByDifficulty[];
    methodology: string;
  };
}

export interface PracticeActivity {
  ordersPlaced: number;
  tradesExecuted: number;
  openPositions: number;
  methodology: string;
}

export interface ReflectionHabit {
  journalEntriesWritten: number;
  tradesExecuted: number;
  tradesWithJournalReflection: number;
  reflectionRatePercent: number | null;
  methodology: string;
}

export interface DashboardSnapshot {
  knowledgeCoverage: KnowledgeCoverage;
  quizAccuracy: QuizAccuracy;
  practiceActivity: PracticeActivity;
  reflectionHabit: ReflectionHabit;
}

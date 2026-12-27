import { describe, expect, it, vi, beforeEach } from "vitest";
import { FindOperator } from "typeorm";
import { AssessmentService } from "./assessment.service.js";
import type { SeedQuiz } from "./seed-data.js";

/**
 * A tiny generic in-memory stand-in for TypeORM, keyed by entity class — same pattern as
 * trading-simulator.service.spec.ts. Covers both the repository surface (`this.quizzes.find`
 * etc.) and the manager surface (`manager.save`/`insert`/`upsert` inside a transaction), backed
 * by the same tables so a transaction's writes are visible to repository reads right after.
 */
function createFakeDb() {
  const tables = new Map<unknown, Record<string, unknown>[]>();
  let nextId = 1;

  function rowsFor(entity: unknown): Record<string, unknown>[] {
    if (!tables.has(entity)) tables.set(entity, []);
    return tables.get(entity)!;
  }

  function matches(row: Record<string, unknown>, where: Record<string, unknown>): boolean {
    return Object.entries(where).every(([key, value]) => {
      if (value instanceof FindOperator) {
        if (value.type === "in") return (value.value as unknown[]).includes(row[key]);
        throw new Error(`fake manager does not support FindOperator type "${value.type}"`);
      }
      return row[key] === value;
    });
  }

  function sortRows(rows: Record<string, unknown>[], order?: Record<string, "ASC" | "DESC">) {
    if (!order) return rows;
    const [field, direction] = Object.entries(order)[0]!;
    const sorted = [...rows].sort((a, b) => ((a[field] as number) > (b[field] as number) ? 1 : -1));
    return direction === "DESC" ? sorted.reverse() : sorted;
  }

  const manager = {
    create: vi.fn((entity: unknown, data: Record<string, unknown>) => ({
      __entity: entity,
      createdAt: new Date(),
      id: `row-${nextId++}`,
      ...data,
    })),
    save: vi.fn(async (data: Record<string, unknown> & { __entity?: unknown }) => {
      const { __entity, ...plain } = data;
      rowsFor(__entity).push(plain);
      return plain;
    }),
    insert: vi.fn(async (entity: unknown, data: Record<string, unknown> | Record<string, unknown>[]) => {
      const list = Array.isArray(data) ? data : [data];
      for (const row of list) {
        rowsFor(entity).push({ id: `row-${nextId++}`, ...row });
      }
    }),
    upsert: vi.fn(async (entity: unknown, data: Record<string, unknown>, conflictPaths: string[]) => {
      const rows = rowsFor(entity);
      const existing = rows.find((row) => conflictPaths.every((key) => row[key] === data[key]));
      if (existing) Object.assign(existing, data);
      else rows.push({ id: `row-${nextId++}`, ...data });
    }),
    findBy: vi.fn(async (entity: unknown, where: Record<string, unknown>) => rowsFor(entity).filter((r) => matches(r, where))),
    findOneByOrFail: vi.fn(async (entity: unknown, where: Record<string, unknown>) => {
      const found = rowsFor(entity).find((r) => matches(r, where));
      if (!found) throw new Error("not found");
      return found;
    }),
    delete: vi.fn(async (entity: unknown, where: Record<string, unknown>) => {
      const remaining = rowsFor(entity).filter((row) => !matches(row, where));
      tables.set(entity, remaining);
    }),
  };

  const dataSource = {
    manager,
    transaction: vi.fn(async (callback: (m: typeof manager) => Promise<unknown>) => callback(manager)),
  };

  function repositoryFor(entity: unknown) {
    return {
      find: vi.fn(async (options?: { where?: Record<string, unknown>; order?: Record<string, "ASC" | "DESC"> }) => {
        const rows = options?.where ? rowsFor(entity).filter((r) => matches(r, options.where!)) : [...rowsFor(entity)];
        return sortRows(rows, options?.order);
      }),
      findOneBy: vi.fn(async (where: Record<string, unknown>) => rowsFor(entity).find((r) => matches(r, where)) ?? null),
    };
  }

  return { manager, dataSource, repositoryFor, rowsFor };
}

describe("AssessmentService", () => {
  let db: ReturnType<typeof createFakeDb>;
  let service: AssessmentService;
  let QuizEntity: object;
  let QuizQuestionEntity: object;
  let QuizOptionEntity: object;
  let AssessmentAttemptEntity: object;
  let QuizAnswerEntity: object;

  beforeEach(async () => {
    db = createFakeDb();
    ({ QuizEntity } = await import("./entities/quiz.entity.js"));
    ({ QuizQuestionEntity } = await import("./entities/quiz-question.entity.js"));
    ({ QuizOptionEntity } = await import("./entities/quiz-option.entity.js"));
    ({ AssessmentAttemptEntity } = await import("./entities/assessment-attempt.entity.js"));
    ({ QuizAnswerEntity } = await import("./entities/quiz-answer.entity.js"));

    service = new AssessmentService(
      db.dataSource as never,
      db.repositoryFor(QuizEntity) as never,
      db.repositoryFor(QuizQuestionEntity) as never,
      db.repositoryFor(QuizOptionEntity) as never,
      db.repositoryFor(AssessmentAttemptEntity) as never,
    );
  });

  function seedOneQuiz() {
    const quiz = { id: "quiz-1", title: "Basics", description: "desc", scopeType: "topic", scopeId: "level-1", difficulty: "beginner" };
    db.rowsFor(QuizEntity).push(quiz);
    const q1 = { id: "q-1", quizId: "quiz-1", question: "Q1?", explanation: "exp1", orderIndex: 0, remediationLessonSlug: "lesson-1" };
    const q2 = { id: "q-2", quizId: "quiz-1", question: "Q2?", explanation: "exp2", orderIndex: 1, remediationLessonSlug: null };
    db.rowsFor(QuizQuestionEntity).push(q1, q2);
    db.rowsFor(QuizOptionEntity).push(
      { id: "o-1a", questionId: "q-1", text: "Right", isCorrect: true, orderIndex: 0 },
      { id: "o-1b", questionId: "q-1", text: "Wrong", isCorrect: false, orderIndex: 1 },
      { id: "o-2a", questionId: "q-2", text: "Wrong", isCorrect: false, orderIndex: 0 },
      { id: "o-2b", questionId: "q-2", text: "Right", isCorrect: true, orderIndex: 1 },
    );
    return { quiz, q1, q2 };
  }

  it("lists quizzes with their question count", async () => {
    seedOneQuiz();
    const quizzes = await service.listQuizzes();
    expect(quizzes).toEqual([
      expect.objectContaining({ id: "quiz-1", title: "Basics", questionCount: 2 }),
    ]);
  });

  it("returns quiz questions and options without revealing which option is correct", async () => {
    seedOneQuiz();
    const detail = await service.getQuiz("quiz-1");
    expect(detail.questions).toHaveLength(2);
    expect(detail.questions[0]!.options).toEqual([
      { id: "o-1a", text: "Right" },
      { id: "o-1b", text: "Wrong" },
    ]);
    expect(JSON.stringify(detail)).not.toContain("isCorrect");
  });

  it("grades a submission, scoring correct/incorrect answers and recording the attempt", async () => {
    seedOneQuiz();
    const result = await service.submitAttempt("user-1", "quiz-1", {
      answers: [
        { questionId: "q-1", optionId: "o-1a" },
        { questionId: "q-2", optionId: "o-2a" },
      ],
    });
    expect(result.score).toBe(1);
    expect(result.totalQuestions).toBe(2);
    const q1Result = result.answers.find((a) => a.questionId === "q-1")!;
    expect(q1Result.isCorrect).toBe(true);
    expect(q1Result.remediationLessonSlug).toBe("lesson-1");
    const q2Result = result.answers.find((a) => a.questionId === "q-2")!;
    expect(q2Result.isCorrect).toBe(false);
    expect(q2Result.correctOptionId).toBe("o-2b");

    const attempts = db.rowsFor(AssessmentAttemptEntity);
    expect(attempts).toHaveLength(1);
    expect(attempts[0]).toMatchObject({ userId: "user-1", quizId: "quiz-1", score: 1, totalQuestions: 2 });
    expect(db.rowsFor(QuizAnswerEntity)).toHaveLength(2);
  });

  it("rejects a submission missing an answer for one of the questions", async () => {
    seedOneQuiz();
    await expect(
      service.submitAttempt("user-1", "quiz-1", { answers: [{ questionId: "q-1", optionId: "o-1a" }] }),
    ).rejects.toThrow(/expected an answer for every question/i);
  });

  it("rejects an option that does not belong to the question it was submitted for", async () => {
    seedOneQuiz();
    await expect(
      service.submitAttempt("user-1", "quiz-1", {
        answers: [
          { questionId: "q-1", optionId: "o-2a" },
          { questionId: "q-2", optionId: "o-2b" },
        ],
      }),
    ).rejects.toThrow(/does not belong to question/i);
  });

  it("summarizes accuracy across attempts, grouped by quiz difficulty", async () => {
    seedOneQuiz();
    db.rowsFor(QuizEntity).push({ id: "quiz-2", title: "Advanced Stuff", description: "d", scopeType: "topic", scopeId: "level-3", difficulty: "advanced" });
    db.rowsFor(AssessmentAttemptEntity).push(
      { id: "a-1", userId: "user-1", quizId: "quiz-1", score: 1, totalQuestions: 2, createdAt: new Date() },
      { id: "a-2", userId: "user-1", quizId: "quiz-1", score: 2, totalQuestions: 2, createdAt: new Date() },
      { id: "a-3", userId: "user-1", quizId: "quiz-2", score: 1, totalQuestions: 4, createdAt: new Date() },
    );

    const summary = await service.getAccuracySummary("user-1");
    expect(summary.attempts).toBe(3);
    const beginner = summary.byDifficulty.find((d) => d.difficulty === "beginner")!;
    expect(beginner).toEqual({ difficulty: "beginner", attempts: 2, averageScorePercent: 75 });
    const advanced = summary.byDifficulty.find((d) => d.difficulty === "advanced")!;
    expect(advanced.averageScorePercent).toBe(25);
  });

  it("returns null accuracy when the user has no attempts yet", async () => {
    const summary = await service.getAccuracySummary("user-1");
    expect(summary).toEqual({ attempts: 0, averageScorePercent: null, byDifficulty: [] });
  });

  it("seeding a quiz twice replaces its questions instead of duplicating them", async () => {
    const definition: SeedQuiz = {
      title: "Basics",
      description: "desc",
      scopeId: "level-1",
      difficulty: "beginner",
      questions: [
        {
          question: "First version",
          explanation: "exp",
          remediationLessonSlug: null,
          options: [
            { text: "A", isCorrect: true },
            { text: "B", isCorrect: false },
          ],
        },
      ],
    };
    await service.seedQuiz(definition);
    expect(db.rowsFor(QuizEntity)).toHaveLength(1);
    expect(db.rowsFor(QuizQuestionEntity)).toHaveLength(1);
    expect(db.rowsFor(QuizQuestionEntity)[0]!.question).toBe("First version");

    await service.seedQuiz({ ...definition, questions: [{ ...definition.questions[0]!, question: "Second version" }] });
    expect(db.rowsFor(QuizEntity)).toHaveLength(1);
    expect(db.rowsFor(QuizQuestionEntity)).toHaveLength(1);
    expect(db.rowsFor(QuizQuestionEntity)[0]!.question).toBe("Second version");
    expect(db.rowsFor(QuizOptionEntity)).toHaveLength(2);
  });
});

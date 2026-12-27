import { describe, expect, it, vi } from "vitest";
import { BadRequestException, NotFoundException } from "@nestjs/common";
import type { Repository } from "typeorm";
import { ContentService } from "./content.service.js";
import type { LessonProgressEntity } from "./entities/lesson-progress.entity.js";
import type { QuizAttemptEntity } from "./entities/quiz-attempt.entity.js";

// "what-is-a-share" has exactly one knowledge-check question (see packages/content).
const KNOWN_LESSON_SLUG = "what-is-a-share";

function makeService() {
  const progressRows: Partial<LessonProgressEntity>[] = [];
  const attemptInserts: Partial<QuizAttemptEntity>[] = [];

  const progressRepo = {
    findBy: vi.fn(async () => progressRows as LessonProgressEntity[]),
    findOneBy: vi.fn(async ({ userId, lessonSlug }: { userId: string; lessonSlug: string }) =>
      progressRows.find((r) => r.userId === userId && r.lessonSlug === lessonSlug),
    ),
    create: vi.fn(
      (partial: Partial<LessonProgressEntity>) => ({ ...partial, updatedAt: new Date() }) as LessonProgressEntity,
    ),
    save: vi.fn(async (row: LessonProgressEntity) => {
      row.updatedAt = new Date(); // TypeORM's @UpdateDateColumn refreshes this on every save.
      if (!progressRows.includes(row)) progressRows.push(row);
      return row;
    }),
  } as unknown as Repository<LessonProgressEntity>;

  const attemptsRepo = {
    insert: vi.fn(async (row: Partial<QuizAttemptEntity>) => {
      attemptInserts.push(row);
    }),
  } as unknown as Repository<QuizAttemptEntity>;

  return { service: new ContentService(progressRepo, attemptsRepo), attemptInserts };
}

describe("ContentService.submitQuiz", () => {
  it("grades a correct answer and records the attempt", async () => {
    const { service, attemptInserts } = makeService();
    const result = await service.submitQuiz("user-1", KNOWN_LESSON_SLUG, {
      answers: [{ questionIndex: 0, optionIndex: 2 }],
    });

    expect(result.score).toBe(1);
    expect(result.totalQuestions).toBe(1);
    expect(result.results[0].isCorrect).toBe(true);
    expect(attemptInserts).toEqual([{ userId: "user-1", lessonSlug: KNOWN_LESSON_SLUG, score: 1, totalQuestions: 1 }]);
  });

  it("grades a wrong answer without throwing", async () => {
    const { service } = makeService();
    const result = await service.submitQuiz("user-1", KNOWN_LESSON_SLUG, {
      answers: [{ questionIndex: 0, optionIndex: 0 }],
    });

    expect(result.score).toBe(0);
    expect(result.results[0].isCorrect).toBe(false);
    expect(result.results[0].correctOptionIndex).toBe(2);
  });

  it("rejects an unknown lesson", async () => {
    const { service } = makeService();
    await expect(
      service.submitQuiz("user-1", "not-a-real-lesson", { answers: [{ questionIndex: 0, optionIndex: 0 }] }),
    ).rejects.toThrow(NotFoundException);
  });

  it("rejects an out-of-range option index", async () => {
    const { service } = makeService();
    await expect(
      service.submitQuiz("user-1", KNOWN_LESSON_SLUG, { answers: [{ questionIndex: 0, optionIndex: 99 }] }),
    ).rejects.toThrow(BadRequestException);
  });

  it("rejects a duplicate answer for the same question", async () => {
    const { service } = makeService();
    await expect(
      service.submitQuiz("user-1", KNOWN_LESSON_SLUG, {
        answers: [
          { questionIndex: 0, optionIndex: 0 },
          { questionIndex: 0, optionIndex: 1 },
        ],
      }),
    ).rejects.toThrow(BadRequestException);
  });

  it("rejects a submission missing an answer for one of the lesson's questions", async () => {
    const { service } = makeService();
    await expect(service.submitQuiz("user-1", KNOWN_LESSON_SLUG, { answers: [] })).rejects.toThrow();
  });
});

describe("ContentService.setProgress", () => {
  it("creates a new progress row and sets completedAt only when completed", async () => {
    const { service } = makeService();
    const inProgress = await service.setProgress("user-1", KNOWN_LESSON_SLUG, "in_progress");
    expect(inProgress.status).toBe("in_progress");
    expect(inProgress.completedAt).toBeNull();

    const completed = await service.setProgress("user-1", KNOWN_LESSON_SLUG, "completed");
    expect(completed.completedAt).not.toBeNull();
  });

  it("rejects an unknown lesson", async () => {
    const { service } = makeService();
    await expect(service.setProgress("user-1", "not-a-real-lesson", "completed")).rejects.toThrow(NotFoundException);
  });
});

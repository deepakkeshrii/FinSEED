import { BadRequestException, Injectable, NotFoundException } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";
import { getLessonBySlug } from "@finseed/content";
import type {
  LessonProgressSnapshot,
  LessonProgressStatus,
  QuizResult,
  SubmitQuizInput,
} from "@finseed/shared-types";
import { LessonProgressEntity } from "./entities/lesson-progress.entity.js";
import { QuizAttemptEntity } from "./entities/quiz-attempt.entity.js";

@Injectable()
export class ContentService {
  constructor(
    @InjectRepository(LessonProgressEntity) private readonly progress: Repository<LessonProgressEntity>,
    @InjectRepository(QuizAttemptEntity) private readonly attempts: Repository<QuizAttemptEntity>,
  ) {}

  async listProgress(userId: string): Promise<LessonProgressSnapshot[]> {
    const rows = await this.progress.findBy({ userId });
    return rows.map((row) => ContentService.toSnapshot(row));
  }

  async setProgress(userId: string, lessonSlug: string, status: LessonProgressStatus): Promise<LessonProgressSnapshot> {
    this.requireLesson(lessonSlug);
    let row = await this.progress.findOneBy({ userId, lessonSlug });
    if (!row) {
      row = this.progress.create({ userId, lessonSlug });
    }
    row.status = status;
    row.completedAt = status === "completed" ? new Date() : null;
    await this.progress.save(row);
    return ContentService.toSnapshot(row);
  }

  async submitQuiz(userId: string, lessonSlug: string, input: SubmitQuizInput): Promise<QuizResult> {
    const lesson = this.requireLesson(lessonSlug);
    const questions = lesson.knowledgeCheck;

    const seen = new Set<number>();
    const results = input.answers.map(({ questionIndex, optionIndex }) => {
      if (seen.has(questionIndex)) {
        throw new BadRequestException(`Duplicate answer for question ${questionIndex}`);
      }
      seen.add(questionIndex);
      const question = questions[questionIndex];
      if (!question) {
        throw new BadRequestException(`Lesson "${lessonSlug}" has no question at index ${questionIndex}`);
      }
      if (optionIndex < 0 || optionIndex >= question.options.length) {
        throw new BadRequestException(`Invalid option index ${optionIndex} for question ${questionIndex}`);
      }
      return {
        questionIndex,
        selectedOptionIndex: optionIndex,
        correctOptionIndex: question.correctOptionIndex,
        isCorrect: optionIndex === question.correctOptionIndex,
        explanation: question.explanation,
      };
    });

    if (results.length !== questions.length) {
      throw new BadRequestException(
        `Expected an answer for every question (${questions.length}), got ${results.length}`,
      );
    }

    const score = results.filter((r) => r.isCorrect).length;
    await this.attempts.insert({ userId, lessonSlug, score, totalQuestions: questions.length });

    return { lessonSlug, score, totalQuestions: questions.length, results };
  }

  /** Read-only aggregate for DashboardModule (ARCHITECTURE.md §8) — lesson-embedded knowledge
   * checks only; standalone assessments are a separate figure from AssessmentModule. */
  async getQuizAccuracySummary(userId: string): Promise<{ attempts: number; averageScorePercent: number | null }> {
    const rows = await this.attempts.findBy({ userId });
    if (rows.length === 0) {
      return { attempts: 0, averageScorePercent: null };
    }
    const average = rows.reduce((sum, row) => sum + (row.score / row.totalQuestions) * 100, 0) / rows.length;
    return { attempts: rows.length, averageScorePercent: Math.round(average * 10) / 10 };
  }

  private requireLesson(lessonSlug: string) {
    const lesson = getLessonBySlug(lessonSlug);
    if (!lesson) {
      throw new NotFoundException(`Unknown lesson "${lessonSlug}"`);
    }
    return lesson;
  }

  private static toSnapshot(row: LessonProgressEntity): LessonProgressSnapshot {
    return {
      lessonSlug: row.lessonSlug,
      status: row.status,
      completedAt: row.completedAt ? row.completedAt.toISOString() : null,
      updatedAt: row.updatedAt.toISOString(),
    };
  }
}

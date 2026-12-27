import { BadRequestException, Injectable, NotFoundException } from "@nestjs/common";
import { InjectDataSource, InjectRepository } from "@nestjs/typeorm";
import { DataSource, In, Repository } from "typeorm";
import type {
  AssessmentAttemptResult,
  AssessmentAttemptSummary,
  QuizAccuracyByDifficulty,
  QuizDetail,
  QuizSummary,
  SubmitAssessmentAttemptInput,
} from "@finseed/shared-types";
import { QuizEntity } from "./entities/quiz.entity.js";
import { QuizQuestionEntity } from "./entities/quiz-question.entity.js";
import { QuizOptionEntity } from "./entities/quiz-option.entity.js";
import { AssessmentAttemptEntity } from "./entities/assessment-attempt.entity.js";
import { QuizAnswerEntity } from "./entities/quiz-answer.entity.js";
import type { SeedQuiz } from "./seed-data.js";

/**
 * Standalone, topic-based Knowledge Assessments (ARCHITECTURE.md §3/§6) — a real, DB-backed
 * question bank distinct from a lesson's small embedded knowledge check (ContentModule). Grading
 * always happens here, server-side: `getQuiz` never sends `isCorrect` to the client.
 */
@Injectable()
export class AssessmentService {
  constructor(
    @InjectDataSource() private readonly dataSource: DataSource,
    @InjectRepository(QuizEntity) private readonly quizzes: Repository<QuizEntity>,
    @InjectRepository(QuizQuestionEntity) private readonly questions: Repository<QuizQuestionEntity>,
    @InjectRepository(QuizOptionEntity) private readonly options: Repository<QuizOptionEntity>,
    @InjectRepository(AssessmentAttemptEntity) private readonly attempts: Repository<AssessmentAttemptEntity>,
  ) {}

  async listQuizzes(): Promise<QuizSummary[]> {
    const quizzes = await this.quizzes.find();
    const allQuestions = quizzes.length ? await this.questions.find({ where: { quizId: In(quizzes.map((q) => q.id)) } }) : [];
    const countByQuiz = new Map<string, number>();
    for (const question of allQuestions) {
      countByQuiz.set(question.quizId, (countByQuiz.get(question.quizId) ?? 0) + 1);
    }

    return quizzes.map((quiz) => ({
      id: quiz.id,
      title: quiz.title,
      description: quiz.description,
      scopeType: quiz.scopeType,
      scopeId: quiz.scopeId,
      difficulty: quiz.difficulty,
      questionCount: countByQuiz.get(quiz.id) ?? 0,
    }));
  }

  async getQuiz(quizId: string): Promise<QuizDetail> {
    const quiz = await this.requireQuiz(quizId);
    const questions = await this.questions.find({ where: { quizId }, order: { orderIndex: "ASC" } });
    const options = questions.length
      ? await this.options.find({
          where: { questionId: In(questions.map((q) => q.id)) },
          order: { orderIndex: "ASC" },
        })
      : [];
    const optionsByQuestion = new Map<string, QuizOptionEntity[]>();
    for (const option of options) {
      const bucket = optionsByQuestion.get(option.questionId) ?? [];
      bucket.push(option);
      optionsByQuestion.set(option.questionId, bucket);
    }

    return {
      id: quiz.id,
      title: quiz.title,
      description: quiz.description,
      difficulty: quiz.difficulty,
      questions: questions.map((question) => ({
        id: question.id,
        question: question.question,
        options: (optionsByQuestion.get(question.id) ?? []).map((option) => ({ id: option.id, text: option.text })),
      })),
    };
  }

  async submitAttempt(
    userId: string,
    quizId: string,
    input: SubmitAssessmentAttemptInput,
  ): Promise<AssessmentAttemptResult> {
    await this.requireQuiz(quizId);
    const questions = await this.questions.find({ where: { quizId }, order: { orderIndex: "ASC" } });
    if (questions.length === 0) {
      throw new NotFoundException(`Quiz "${quizId}" has no questions`);
    }
    const options = await this.options.find({ where: { questionId: In(questions.map((q) => q.id)) } });
    const optionsByQuestion = new Map<string, QuizOptionEntity[]>();
    for (const option of options) {
      const bucket = optionsByQuestion.get(option.questionId) ?? [];
      bucket.push(option);
      optionsByQuestion.set(option.questionId, bucket);
    }

    const answerByQuestionId = new Map(input.answers.map((a) => [a.questionId, a.optionId]));
    if (answerByQuestionId.size !== input.answers.length) {
      throw new BadRequestException("Duplicate answer for the same question");
    }
    if (answerByQuestionId.size !== questions.length) {
      throw new BadRequestException(`Expected an answer for every question (${questions.length})`);
    }

    const results = questions.map((question) => {
      const selectedOptionId = answerByQuestionId.get(question.id);
      if (!selectedOptionId) {
        throw new BadRequestException(`Missing answer for question ${question.id}`);
      }
      const questionOptions = optionsByQuestion.get(question.id) ?? [];
      const selected = questionOptions.find((o) => o.id === selectedOptionId);
      if (!selected) {
        throw new BadRequestException(`Option "${selectedOptionId}" does not belong to question "${question.id}"`);
      }
      const correct = questionOptions.find((o) => o.isCorrect);
      if (!correct) {
        throw new NotFoundException(`Question "${question.id}" has no correct option configured`);
      }
      return {
        questionId: question.id,
        question: question.question,
        selectedOptionId,
        isCorrect: selected.isCorrect,
        correctOptionId: correct.id,
        explanation: question.explanation,
        remediationLessonSlug: question.remediationLessonSlug,
      };
    });

    const score = results.filter((r) => r.isCorrect).length;

    const attemptId = await this.dataSource.transaction(async (manager) => {
      const attempt = manager.create(AssessmentAttemptEntity, {
        userId,
        quizId,
        score,
        totalQuestions: questions.length,
      });
      await manager.save(attempt);
      await manager.insert(
        QuizAnswerEntity,
        results.map((r) => ({
          attemptId: attempt.id,
          questionId: r.questionId,
          optionId: r.selectedOptionId,
          isCorrect: r.isCorrect,
        })),
      );
      return attempt.id;
    });

    return { attemptId, quizId, score, totalQuestions: questions.length, answers: results };
  }

  async listAttempts(userId: string, quizId?: string): Promise<AssessmentAttemptSummary[]> {
    const rows = await this.attempts.find({
      where: quizId ? { userId, quizId } : { userId },
      order: { createdAt: "DESC" },
    });
    if (rows.length === 0) {
      return [];
    }
    const quizzes = await this.quizzes.find({ where: { id: In(rows.map((r) => r.quizId)) } });
    const quizById = new Map(quizzes.map((q) => [q.id, q]));
    return rows.map((row) => {
      const quiz = quizById.get(row.quizId);
      return {
        id: row.id,
        quizId: row.quizId,
        quizTitle: quiz?.title ?? "Unknown quiz",
        difficulty: quiz?.difficulty ?? "beginner",
        score: row.score,
        totalQuestions: row.totalQuestions,
        createdAt: row.createdAt.toISOString(),
      };
    });
  }

  /** Read-only aggregate for DashboardModule (ARCHITECTURE.md §8) — the average is computed
   * across every attempt, not just the best one, so retaking a quiz honestly reflects both
   * tries rather than only the flattering outcome. */
  async getAccuracySummary(
    userId: string,
  ): Promise<{ attempts: number; averageScorePercent: number | null; byDifficulty: QuizAccuracyByDifficulty[] }> {
    const rows = await this.attempts.find({ where: { userId } });
    if (rows.length === 0) {
      return { attempts: 0, averageScorePercent: null, byDifficulty: [] };
    }
    const quizzes = await this.quizzes.find({ where: { id: In(rows.map((r) => r.quizId)) } });
    const difficultyByQuiz = new Map(quizzes.map((q) => [q.id, q.difficulty]));

    const percentOf = (row: AssessmentAttemptEntity) => (row.score / row.totalQuestions) * 100;
    const overallAverage = rows.reduce((sum, row) => sum + percentOf(row), 0) / rows.length;

    const byDifficultyRows = new Map<string, AssessmentAttemptEntity[]>();
    for (const row of rows) {
      const difficulty = difficultyByQuiz.get(row.quizId) ?? "beginner";
      const bucket = byDifficultyRows.get(difficulty) ?? [];
      bucket.push(row);
      byDifficultyRows.set(difficulty, bucket);
    }

    return {
      attempts: rows.length,
      averageScorePercent: Math.round(overallAverage * 10) / 10,
      byDifficulty: [...byDifficultyRows.entries()].map(([difficulty, bucket]) => ({
        difficulty,
        attempts: bucket.length,
        averageScorePercent:
          Math.round((bucket.reduce((sum, row) => sum + percentOf(row), 0) / bucket.length) * 10) / 10,
      })),
    };
  }

  /**
   * Idempotent reseed for one authored quiz definition (`seed-data.ts`): upserts the quiz row
   * keyed on (scopeType, scopeId, difficulty), then wholesale-replaces its questions/options.
   * Replacing rather than diffing question-by-question keeps authoring simple — a content
   * editor rewrites the seed file's array for a topic and reruns the script.
   */
  async seedQuiz(definition: SeedQuiz): Promise<void> {
    await this.dataSource.transaction(async (manager) => {
      await manager.upsert(
        QuizEntity,
        {
          title: definition.title,
          description: definition.description,
          scopeType: "topic",
          scopeId: definition.scopeId,
          difficulty: definition.difficulty,
        },
        ["scopeType", "scopeId", "difficulty"],
      );
      const quiz = await manager.findOneByOrFail(QuizEntity, {
        scopeType: "topic",
        scopeId: definition.scopeId,
        difficulty: definition.difficulty,
      });

      const existingQuestions = await manager.findBy(QuizQuestionEntity, { quizId: quiz.id });
      if (existingQuestions.length > 0) {
        await manager.delete(QuizOptionEntity, { questionId: In(existingQuestions.map((q) => q.id)) });
        await manager.delete(QuizQuestionEntity, { quizId: quiz.id });
      }

      for (const [index, question] of definition.questions.entries()) {
        const questionRow = manager.create(QuizQuestionEntity, {
          quizId: quiz.id,
          question: question.question,
          explanation: question.explanation,
          remediationLessonSlug: question.remediationLessonSlug,
          orderIndex: index,
        });
        await manager.save(questionRow);
        await manager.insert(
          QuizOptionEntity,
          question.options.map((option, optionIndex) => ({
            questionId: questionRow.id,
            text: option.text,
            isCorrect: option.isCorrect,
            orderIndex: optionIndex,
          })),
        );
      }
    });
  }

  private async requireQuiz(quizId: string): Promise<QuizEntity> {
    const quiz = await this.quizzes.findOneBy({ id: quizId });
    if (!quiz) {
      throw new NotFoundException(`Unknown quiz "${quizId}"`);
    }
    return quiz;
  }
}

import { Injectable } from "@nestjs/common";
import { lessons } from "@finseed/content";
import type { DashboardSnapshot } from "@finseed/shared-types";
import { ContentService } from "../content/content.service.js";
import { AssessmentService } from "../assessment/assessment.service.js";
import { TradingSimulatorService } from "../trading-simulator/trading-simulator.service.js";
import { JournalService } from "../journal/journal.service.js";

/**
 * Read-only aggregator (ARCHITECTURE.md §3/§8). Every field below is computed from exactly one
 * other module's public service and carries its own `methodology` string — nothing here blends
 * two modules' numbers into a single derived figure, so this can never become a misleading
 * "investment readiness score."
 */
@Injectable()
export class DashboardService {
  constructor(
    private readonly content: ContentService,
    private readonly assessment: AssessmentService,
    private readonly trading: TradingSimulatorService,
    private readonly journal: JournalService,
  ) {}

  async getSnapshot(userId: string): Promise<DashboardSnapshot> {
    const [progress, lessonQuizStats, assessmentStats, orders, trades, holdings, journalEntries] = await Promise.all([
      this.content.listProgress(userId),
      this.content.getQuizAccuracySummary(userId),
      this.assessment.getAccuracySummary(userId),
      this.trading.listOrders(userId),
      this.trading.listTrades(userId),
      this.trading.listHoldings(userId),
      this.journal.list(userId),
    ]);

    const completedLessons = progress.filter((p) => p.status === "completed").length;
    const totalLessons = lessons.length;

    const tradeIdsWithJournal = new Set(journalEntries.map((j) => j.tradeId).filter((id): id is string => id !== null));
    const tradesWithJournalReflection = trades.filter((t) => tradeIdsWithJournal.has(t.id)).length;

    return {
      knowledgeCoverage: {
        completedLessons,
        totalLessons,
        percentComplete: totalLessons === 0 ? 0 : Math.round((completedLessons / totalLessons) * 1000) / 10,
        methodology: "Lessons marked \"completed\" in the Learning Academy, divided by the total number of authored lessons across all levels.",
      },
      quizAccuracy: {
        lessonKnowledgeChecks: {
          attempts: lessonQuizStats.attempts,
          averageScorePercent: lessonQuizStats.averageScorePercent,
          methodology: "Average of (correct answers ÷ total questions) across every lesson-embedded knowledge check attempt, including retakes.",
        },
        standaloneAssessments: {
          attempts: assessmentStats.attempts,
          averageScorePercent: assessmentStats.averageScorePercent,
          byDifficulty: assessmentStats.byDifficulty,
          methodology: "Average of (correct answers ÷ total questions) across every standalone Knowledge Assessment attempt, grouped by difficulty, including retakes.",
        },
      },
      practiceActivity: {
        ordersPlaced: orders.length,
        tradesExecuted: trades.length,
        openPositions: holdings.length,
        methodology: "Raw counts from the Trading Practice Simulator: orders ever placed, trades that have actually filled, and holdings currently open. Not a performance measure — profit/loss is shown separately in the simulator itself, never folded in here.",
      },
      reflectionHabit: {
        journalEntriesWritten: journalEntries.length,
        tradesExecuted: trades.length,
        tradesWithJournalReflection,
        reflectionRatePercent:
          trades.length === 0 ? null : Math.round((tradesWithJournalReflection / trades.length) * 1000) / 10,
        methodology: "Share of filled trades that have at least one linked Trading Journal entry. Measures a reflection habit, not trading skill or outcome.",
      },
    };
  }
}

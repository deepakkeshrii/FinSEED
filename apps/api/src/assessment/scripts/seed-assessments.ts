import "dotenv/config";
import "reflect-metadata";
import { NestFactory } from "@nestjs/core";
import { AppModule } from "../../app.module.js";
import { AssessmentService } from "../assessment.service.js";
import { seedQuizzes } from "../seed-data.js";

/**
 * Loads `seed-data.ts`'s authored quizzes into the database: `npm run seed:assessments --workspace apps/api`.
 * Safe to rerun — each quiz is upserted and its questions/options wholesale-replaced, never
 * duplicated (see `AssessmentService.seedQuiz`).
 */
async function main() {
  const app = await NestFactory.createApplicationContext(AppModule, { logger: ["log", "warn", "error"] });
  try {
    const assessment = app.get(AssessmentService);
    for (const quiz of seedQuizzes) {
      await assessment.seedQuiz(quiz);
      console.log(`Seeded quiz "${quiz.title}" (${quiz.questions.length} questions)`);
    }
  } finally {
    await app.close();
  }
}

main().catch((error) => {
  console.error("Assessment seeding failed:", error);
  process.exitCode = 1;
});

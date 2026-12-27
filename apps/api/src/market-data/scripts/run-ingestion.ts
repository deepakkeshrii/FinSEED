import "dotenv/config";
import "reflect-metadata";
import { NestFactory } from "@nestjs/core";
import { AppModule } from "../../app.module.js";
import { BhavcopyIngestionService } from "../bhavcopy-ingestion.service.js";

/**
 * Manual trigger for the bhavcopy ingestion job: `npm run ingest:bhavcopy --workspace apps/api -- --date=2026-12-18`.
 * Defaults to the most recent weekday before today if --date is omitted. There's no cron
 * schedule wired up yet (Phase 3 scope is "the job exists and works," not "it's unattended") —
 * add one with @nestjs/schedule once this has been run successfully against real Postgres and
 * real NSE connectivity at least once.
 */
function parseDateArg(): Date {
  const arg = process.argv.find((value) => value.startsWith("--date="));
  if (arg) {
    const isoDate = arg.slice("--date=".length);
    const parsed = new Date(`${isoDate}T00:00:00Z`);
    if (Number.isNaN(parsed.getTime())) {
      throw new Error(`Invalid --date value "${isoDate}", expected YYYY-MM-DD`);
    }
    return parsed;
  }

  const date = new Date();
  date.setUTCDate(date.getUTCDate() - 1);
  while (date.getUTCDay() === 0 || date.getUTCDay() === 6) {
    date.setUTCDate(date.getUTCDate() - 1);
  }
  return date;
}

async function main() {
  const date = parseDateArg();
  const app = await NestFactory.createApplicationContext(AppModule, { logger: ["log", "warn", "error"] });
  try {
    const ingestion = app.get(BhavcopyIngestionService);
    const summary = await ingestion.ingestForDate(date);
    console.log(JSON.stringify(summary, null, 2));
  } finally {
    await app.close();
  }
}

main().catch((error) => {
  console.error("Bhavcopy ingestion failed:", error);
  process.exitCode = 1;
});

import { Injectable, Logger } from "@nestjs/common";
import { InjectDataSource } from "@nestjs/typeorm";
import { DataSource, EntityManager } from "typeorm";
import { getMarketFundamentalsBySymbol } from "@finseed/content";
import { parseBhavcopyCsv, type BhavcopyRow } from "./bhavcopy-parser.js";
import { InstrumentEntity } from "./entities/instrument.entity.js";
import { InstrumentPriceHistoryEntity } from "./entities/instrument-price-history.entity.js";
import { InstrumentFundamentalsSnapshotEntity } from "./entities/instrument-fundamentals-snapshot.entity.js";

export interface IngestionSummary {
  date: string;
  rowsParsed: number;
  instrumentsUpserted: number;
  priceRowsUpserted: number;
  fundamentalsUpserted: number;
}

const BROWSER_USER_AGENT =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/125.0.0.0 Safari/537.36";

/**
 * Ingests NSE's official daily bhavcopy — a free, published end-of-day data export, not a
 * live feed and not scraped from a rendered page (ARCHITECTURE.md §5). Every row it writes
 * is tagged `source: "historical_official"`; this service never writes anything labeled
 * `SIMULATED` or `LIVE`.
 *
 * Not yet verified against the live NSE endpoint — this sandbox has no network route to
 * nseindia.com, so only the CSV-parsing half (bhavcopy-parser.spec.ts) has been exercised
 * against a real-shaped fixture. Run `npm run ingest:bhavcopy --workspace apps/api -- --date=YYYY-MM-DD`
 * once Postgres is up; if the fetch 403s or the parser throws `BhavcopyFormatError`, that's the
 * one part of Phase 3 still needing a first real run.
 */
@Injectable()
export class BhavcopyIngestionService {
  private readonly logger = new Logger(BhavcopyIngestionService.name);

  constructor(@InjectDataSource() private readonly dataSource: DataSource) {}

  async ingestForDate(date: Date): Promise<IngestionSummary> {
    const csvText = await this.fetchBhavcopyCsv(date);
    const rows = parseBhavcopyCsv(csvText);
    return this.ingestRows(date, rows);
  }

  private async fetchBhavcopyCsv(date: Date): Promise<string> {
    const ddmmyyyy = this.formatDdMmYyyy(date);
    const url = `https://nsearchives.nseindia.com/products/content/sec_bhavdata_full_${ddmmyyyy}.csv`;

    // NSE's main site gates requests behind a session cookie; the archives subdomain usually
    // doesn't, but we fetch the homepage first anyway so a Set-Cookie challenge doesn't silently
    // turn into a 401/403 further down.
    let cookie = "";
    try {
      const bootstrap = await fetch("https://www.nseindia.com", {
        headers: { "User-Agent": BROWSER_USER_AGENT, Accept: "text/html" },
      });
      const setCookies = bootstrap.headers.getSetCookie?.() ?? [];
      cookie = setCookies.map((value) => value.split(";")[0]).join("; ");
    } catch (error) {
      this.logger.warn(`Cookie bootstrap request failed, continuing without a cookie: ${String(error)}`);
    }

    const response = await fetch(url, {
      headers: {
        "User-Agent": BROWSER_USER_AGENT,
        Accept: "text/csv,*/*",
        Referer: "https://www.nseindia.com/all-reports",
        ...(cookie ? { Cookie: cookie } : {}),
      },
    });
    if (!response.ok) {
      throw new Error(`Bhavcopy fetch failed: ${response.status} ${response.statusText} (${url})`);
    }
    return response.text();
  }

  private formatDdMmYyyy(date: Date): string {
    const dd = String(date.getUTCDate()).padStart(2, "0");
    const mm = String(date.getUTCMonth() + 1).padStart(2, "0");
    const yyyy = date.getUTCFullYear();
    return `${dd}${mm}${yyyy}`;
  }

  async ingestRows(date: Date, rows: BhavcopyRow[]): Promise<IngestionSummary> {
    const isoDate = date.toISOString().slice(0, 10);
    const summary: IngestionSummary = {
      date: isoDate,
      rowsParsed: rows.length,
      instrumentsUpserted: 0,
      priceRowsUpserted: 0,
      fundamentalsUpserted: 0,
    };

    await this.dataSource.transaction(async (manager) => {
      for (const row of rows) {
        const instrument = await this.upsertInstrument(manager, row);
        summary.instrumentsUpserted++;

        await manager.upsert(
          InstrumentPriceHistoryEntity,
          {
            instrumentId: instrument.id,
            date: row.date,
            open: row.open,
            high: row.high,
            low: row.low,
            close: row.close,
            volume: row.volume,
            source: "historical_official",
          },
          ["instrumentId", "date"],
        );
        summary.priceRowsUpserted++;

        const curated = getMarketFundamentalsBySymbol(row.symbol);
        if (curated) {
          await manager.upsert(
            InstrumentFundamentalsSnapshotEntity,
            {
              instrumentId: instrument.id,
              asOf: row.date,
              peRatio: curated.peRatio?.toString() ?? null,
              eps: curated.eps?.toString() ?? null,
              dividendYield: curated.dividendYield?.toString() ?? null,
              source: "curated_illustrative",
              note: curated.note,
            },
            ["instrumentId", "asOf"],
          );
          summary.fundamentalsUpserted++;
        }
      }
    });

    this.logger.log(
      `Ingested ${summary.priceRowsUpserted} price rows for ${isoDate} (${summary.instrumentsUpserted} instruments touched, ${summary.fundamentalsUpserted} fundamentals snapshots)`,
    );
    return summary;
  }

  private async upsertInstrument(manager: EntityManager, row: BhavcopyRow): Promise<InstrumentEntity> {
    const curated = getMarketFundamentalsBySymbol(row.symbol);
    const existing = await manager.findOneBy(InstrumentEntity, { symbol: row.symbol, exchange: "NSE" });

    if (!existing) {
      return manager.save(
        manager.create(InstrumentEntity, {
          symbol: row.symbol,
          exchange: "NSE",
          name: curated?.name ?? row.symbol,
          sector: curated?.sector ?? "Unclassified",
          marketCapBucket: curated?.marketCapBucket ?? "unclassified",
          isin: row.isin,
        }),
      );
    }

    await manager.update(InstrumentEntity, existing.id, {
      name: curated?.name ?? existing.name,
      sector: curated?.sector ?? existing.sector,
      marketCapBucket: curated?.marketCapBucket ?? existing.marketCapBucket,
      isin: row.isin ?? existing.isin,
    });
    return existing;
  }
}

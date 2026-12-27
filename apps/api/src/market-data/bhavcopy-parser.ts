/**
 * Parses NSE's official daily "Full Bhavcopy and Security Deliverable data" CSV
 * (`sec_bhavdata_full_DDMMYYYY.csv`), a free published data export — not a scrape of a
 * rendered page (ARCHITECTURE.md §5). Kept separate from the HTTP fetch in
 * BhavcopyIngestionService so the parsing logic can be unit-tested against a fixture string
 * with no network or database involved.
 *
 * Caveat for whoever runs this against the live file first: NSE's exact column names/order
 * have changed over the years and this parser was written from documented column names, not
 * verified against a freshly downloaded file (no network reachable to nseindia.com from the
 * environment this was built in). If ingestion throws `BhavcopyFormatError`, compare the
 * actual CSV header row against `REQUIRED_COLUMNS` below and adjust the mapping.
 */

export class BhavcopyFormatError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "BhavcopyFormatError";
  }
}

export interface BhavcopyRow {
  symbol: string;
  series: string;
  date: string; // YYYY-MM-DD
  open: string;
  high: string;
  low: string;
  close: string;
  volume: string;
  isin: string | null;
}

const REQUIRED_COLUMNS = [
  "SYMBOL",
  "SERIES",
  "DATE1",
  "OPEN_PRICE",
  "HIGH_PRICE",
  "LOW_PRICE",
  "CLOSE_PRICE",
  "TTL_TRD_QNTY",
] as const;

const MONTH_ABBREVIATIONS: Record<string, string> = {
  jan: "01",
  feb: "02",
  mar: "03",
  apr: "04",
  may: "05",
  jun: "06",
  jul: "07",
  aug: "08",
  sep: "09",
  oct: "10",
  nov: "11",
  dec: "12",
};

/** NSE dates in this file look like "18-Dec-2026". Converts to "2026-12-18". */
function parseNseDate(raw: string): string {
  const match = /^(\d{1,2})-([A-Za-z]{3})-(\d{4})$/.exec(raw.trim());
  if (!match) {
    throw new BhavcopyFormatError(`Unrecognized date format: "${raw}" (expected DD-Mon-YYYY)`);
  }
  const [, day, monthAbbr, year] = match;
  const month = MONTH_ABBREVIATIONS[monthAbbr.toLowerCase()];
  if (!month) {
    throw new BhavcopyFormatError(`Unrecognized month abbreviation: "${monthAbbr}"`);
  }
  return `${year}-${month}-${day.padStart(2, "0")}`;
}

/** Splits one CSV line on commas, trimming surrounding whitespace from each field (NSE pads some columns with spaces). */
function splitCsvLine(line: string): string[] {
  return line.split(",").map((field) => field.trim());
}

export function parseBhavcopyCsv(csvText: string): BhavcopyRow[] {
  const lines = csvText.split(/\r?\n/).filter((line) => line.trim().length > 0);
  if (lines.length === 0) {
    throw new BhavcopyFormatError("Empty bhavcopy file");
  }

  const header = splitCsvLine(lines[0]).map((col) => col.toUpperCase());
  const columnIndex = new Map(header.map((col, index) => [col, index]));

  for (const required of REQUIRED_COLUMNS) {
    if (!columnIndex.has(required)) {
      throw new BhavcopyFormatError(
        `Missing expected column "${required}" in bhavcopy header: [${header.join(", ")}]`,
      );
    }
  }
  const isinIndex = columnIndex.get("ISIN");

  const rows: BhavcopyRow[] = [];
  for (let lineIndex = 1; lineIndex < lines.length; lineIndex++) {
    const fields = splitCsvLine(lines[lineIndex]);
    const get = (column: (typeof REQUIRED_COLUMNS)[number]): string => fields[columnIndex.get(column)!] ?? "";

    const series = get("SERIES").toUpperCase();
    if (series !== "EQ") {
      // Only the plain "equity" series represents one ordinary share per instrument; NSE's
      // bhavcopy also carries other series (e.g. preference shares, SME) we don't model yet.
      continue;
    }

    rows.push({
      symbol: get("SYMBOL").toUpperCase(),
      series,
      date: parseNseDate(get("DATE1")),
      open: get("OPEN_PRICE"),
      high: get("HIGH_PRICE"),
      low: get("LOW_PRICE"),
      close: get("CLOSE_PRICE"),
      volume: get("TTL_TRD_QNTY").replace(/\.0+$/, ""),
      isin: isinIndex !== undefined ? (fields[isinIndex]?.trim() ?? null) : null,
    });
  }

  return rows;
}

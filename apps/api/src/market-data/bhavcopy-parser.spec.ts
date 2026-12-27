import { describe, expect, it } from "vitest";
import { BhavcopyFormatError, parseBhavcopyCsv } from "./bhavcopy-parser.js";

const SAMPLE_CSV = [
  "SYMBOL,SERIES,DATE1,PREV_CLOSE,OPEN_PRICE,HIGH_PRICE,LOW_PRICE,LAST_PRICE,CLOSE_PRICE,AVG_PRICE,TTL_TRD_QNTY,TURNOVER_LACS,NO_OF_TRADES,DELIV_QTY,DELIV_PER,ISIN",
  "RELIANCE,EQ,18-Dec-2026,2440.00,2442.00,2460.50,2438.00,2451.00,2451.00,2450.10,1234567,30234.56,45678,987654,80.02,INE002A01018",
  "TCS,EQ,18-Dec-2026,3900.00,3905.00,3920.00,3890.00,3915.00,3915.00,3908.00,234567,9123.45,12345,180000,76.75,INE467B01029",
  "SOMECO,BE,18-Dec-2026,100.00,101.00,102.00,99.00,100.50,100.50,100.60,5000,5.03,10,2000,40.00,INE000000000",
].join("\n");

describe("parseBhavcopyCsv", () => {
  it("parses EQ-series rows into normalized OHLCV data", () => {
    const rows = parseBhavcopyCsv(SAMPLE_CSV);
    expect(rows).toHaveLength(2);
    expect(rows[0]).toEqual({
      symbol: "RELIANCE",
      series: "EQ",
      date: "2026-12-18",
      open: "2442.00",
      high: "2460.50",
      low: "2438.00",
      close: "2451.00",
      volume: "1234567",
      isin: "INE002A01018",
    });
  });

  it("excludes non-EQ series rows", () => {
    const rows = parseBhavcopyCsv(SAMPLE_CSV);
    expect(rows.find((row) => row.symbol === "SOMECO")).toBeUndefined();
  });

  it("throws BhavcopyFormatError when a required column is missing", () => {
    const badCsv = "SYMBOL,SERIES,DATE1\nRELIANCE,EQ,18-Dec-2026";
    expect(() => parseBhavcopyCsv(badCsv)).toThrow(BhavcopyFormatError);
  });

  it("throws BhavcopyFormatError on an unparsable date", () => {
    const badCsv = SAMPLE_CSV.replace("18-Dec-2026", "2026/12/18");
    expect(() => parseBhavcopyCsv(badCsv)).toThrow(BhavcopyFormatError);
  });

  it("throws BhavcopyFormatError on an empty file", () => {
    expect(() => parseBhavcopyCsv("")).toThrow(BhavcopyFormatError);
  });

  it("is tolerant of header column order and surrounding whitespace", () => {
    const reordered = [
      " SYMBOL , SERIES ,DATE1,OPEN_PRICE,HIGH_PRICE,LOW_PRICE,CLOSE_PRICE,TTL_TRD_QNTY ,ISIN",
      "INFY, EQ ,18-Dec-2026,1500.00,1520.00,1490.00,1510.00,100000, INE009A01021 ",
    ].join("\n");
    const rows = parseBhavcopyCsv(reordered);
    expect(rows).toEqual([
      {
        symbol: "INFY",
        series: "EQ",
        date: "2026-12-18",
        open: "1500.00",
        high: "1520.00",
        low: "1490.00",
        close: "1510.00",
        volume: "100000",
        isin: "INE009A01021",
      },
    ]);
  });
});

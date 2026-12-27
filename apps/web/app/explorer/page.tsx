"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import type { InstrumentSummary } from "@finseed/shared-types";
import * as api from "../../lib/api-client";

const MARKET_CAP_LABEL: Record<InstrumentSummary["marketCapBucket"], string> = {
  large: "Large cap",
  mid: "Mid cap",
  small: "Small cap",
  unclassified: "Unclassified",
};

export default function ExplorerPage() {
  const [query, setQuery] = useState("");
  const [instruments, setInstruments] = useState<InstrumentSummary[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    api
      .searchInstruments(query)
      .then((results) => {
        if (!cancelled) setInstruments(results);
      })
      .catch((err) => {
        if (!cancelled) setError(err instanceof api.ApiError ? err.message : "Could not load instruments.");
      });
    return () => {
      cancelled = true;
    };
  }, [query]);

  return (
    <div className="container py-5">
      <h1 className="h3 mb-1">Stock Market Explorer</h1>
      <p className="text-muted mb-4">
        Search NSE-listed companies and look at their historical price charts. This is real,
        officially published end-of-day data — always labeled with its provenance, never shown
        as a live quote.
      </p>

      <input
        type="search"
        className="form-control mb-4"
        style={{ maxWidth: 420 }}
        aria-label="Search instruments by symbol, name or sector"
        placeholder="Search by symbol, name or sector…"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
      />

      {error && <div className="alert alert-danger">{error}</div>}

      {instruments === null ? (
        <p className="text-muted">Loading…</p>
      ) : instruments.length === 0 ? (
        <p className="text-muted">
          No instruments found. If this is a fresh install, the instrument catalog is empty until
          the bhavcopy ingestion job has been run at least once — see ARCHITECTURE.md §5.
        </p>
      ) : (
        <div className="table-responsive">
          <table className="table align-middle">
            <thead>
              <tr>
                <th>Symbol</th>
                <th>Company</th>
                <th>Sector</th>
                <th>Market cap</th>
              </tr>
            </thead>
            <tbody>
              {instruments.map((instrument) => (
                <tr key={`${instrument.exchange}:${instrument.symbol}`}>
                  <td>
                    <Link href={`/explorer/${instrument.symbol}`}>{instrument.symbol}</Link>
                    <span className="text-muted small ms-1">{instrument.exchange}</span>
                  </td>
                  <td>{instrument.name}</td>
                  <td>{instrument.sector}</td>
                  <td>{MARKET_CAP_LABEL[instrument.marketCapBucket]}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

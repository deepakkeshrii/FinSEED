"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { DataProvenance, type InstrumentDetail, type PriceBar, type SimulatedPricePoint } from "@finseed/shared-types";
import * as api from "../../../lib/api-client";
import { DataProvenanceBadge } from "../../../components/DataProvenanceBadge";
import { PriceChart } from "../../../components/PriceChart";

export function InstrumentDetailClient({ symbol }: { symbol: string }) {
  const [instrument, setInstrument] = useState<InstrumentDetail | null>(null);
  const [bars, setBars] = useState<PriceBar[] | null>(null);
  const [simulated, setSimulated] = useState<SimulatedPricePoint | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    Promise.all([api.getInstrument(symbol), api.getInstrumentHistory(symbol), api.getSimulatedPrice(symbol)])
      .then(([detail, history, price]) => {
        if (cancelled) return;
        setInstrument(detail);
        setBars(history);
        setSimulated(price);
      })
      .catch((err) => {
        if (!cancelled) setError(err instanceof api.ApiError ? err.message : "Could not load this instrument.");
      });
    return () => {
      cancelled = true;
    };
  }, [symbol]);

  if (error) {
    return (
      <div className="container py-5">
        <div className="alert alert-danger">{error}</div>
        <Link href="/explorer">Back to Explorer</Link>
      </div>
    );
  }

  if (!instrument || bars === null) {
    return (
      <div className="container py-5">
        <p className="text-muted">Loading…</p>
      </div>
    );
  }

  const latestClose = bars.length > 0 ? bars[bars.length - 1] : null;

  return (
    <div className="container py-5">
      <Link href="/explorer" className="d-inline-block mb-3">
        &larr; Back to Explorer
      </Link>
      <h1 className="h3 mb-0">
        {instrument.name} <span className="text-muted">({instrument.symbol})</span>
      </h1>
      <p className="text-muted">
        {instrument.exchange} &middot; {instrument.sector}
      </p>

      <div className="row g-4 my-2">
        <div className="col-md-4">
          <div className="card h-100">
            <div className="card-body">
              <h6 className="card-subtitle text-muted mb-2">Last close</h6>
              {latestClose ? (
                <>
                  <p className="h4 mb-1">₹{Number(latestClose.close).toLocaleString("en-IN")}</p>
                  <p className="small text-muted mb-1">{latestClose.date}</p>
                  <DataProvenanceBadge provenance={DataProvenance.HISTORICAL} />
                </>
              ) : (
                <p className="text-muted mb-0">No historical data yet.</p>
              )}
            </div>
          </div>
        </div>
        <div className="col-md-4">
          <div className="card h-100">
            <div className="card-body">
              <h6 className="card-subtitle text-muted mb-2">Simulated price</h6>
              {simulated ? (
                <>
                  <p className="h4 mb-1">₹{Number(simulated.price).toLocaleString("en-IN")}</p>
                  <p className="small text-muted mb-1">Based on {simulated.basedOnCloseDate} close</p>
                  <DataProvenanceBadge provenance={DataProvenance.SIMULATED} />
                </>
              ) : (
                <p className="text-muted mb-0">
                  Only shown during simulated market hours (9:15–15:30 IST, Mon–Fri).
                </p>
              )}
            </div>
          </div>
        </div>
        <div className="col-md-4">
          <div className="card h-100">
            <div className="card-body">
              <h6 className="card-subtitle text-muted mb-2">Fundamentals</h6>
              {instrument.latestFundamentals ? (
                <>
                  <p className="mb-1 small">P/E: {instrument.latestFundamentals.peRatio ?? "—"}</p>
                  <p className="mb-1 small">EPS: {instrument.latestFundamentals.eps ?? "—"}</p>
                  <p className="mb-2 small">
                    Dividend yield: {instrument.latestFundamentals.dividendYield ?? "—"}%
                  </p>
                  <p className="small text-muted mb-0">{instrument.latestFundamentals.note}</p>
                </>
              ) : (
                <p className="text-muted mb-0">No fundamentals data available for this instrument.</p>
              )}
            </div>
          </div>
        </div>
      </div>

      <h2 className="h5 mt-4 mb-2">
        Price history <DataProvenanceBadge provenance={DataProvenance.HISTORICAL} />
      </h2>
      <PriceChart bars={bars} />
    </div>
  );
}

"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import type {
  CompoundingProjectionResponse,
  DividendProjectionResponse,
  DownturnStressResponse,
  InvestmentPortfolioSnapshot,
} from "@finseed/shared-types";
import * as api from "../../../lib/api-client";
import { DataProvenanceBadge } from "../../../components/DataProvenanceBadge";
import { useAuth } from "../../providers";

export default function InvestmentSimulatorPage() {
  const { user, loading } = useAuth();
  const [portfolios, setPortfolios] = useState<InvestmentPortfolioSnapshot[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [newPortfolioName, setNewPortfolioName] = useState("");

  useEffect(() => {
    if (!user) return;
    let cancelled = false;
    api
      .listInvestmentPortfolios()
      .then((result) => {
        if (!cancelled) setPortfolios(result);
      })
      .catch((err) => {
        if (!cancelled) setError(err instanceof api.ApiError ? err.message : "Could not load your portfolios.");
      });
    return () => {
      cancelled = true;
    };
  }, [user]);

  function replacePortfolio(updated: InvestmentPortfolioSnapshot) {
    setPortfolios((prev) => prev?.map((p) => (p.id === updated.id ? updated : p)) ?? null);
  }

  async function handleCreatePortfolio(e: React.FormEvent) {
    e.preventDefault();
    if (!newPortfolioName.trim()) return;
    try {
      const portfolio = await api.createInvestmentPortfolio({ name: newPortfolioName });
      setPortfolios((prev) => [...(prev ?? []), portfolio]);
      setNewPortfolioName("");
    } catch (err) {
      setError(err instanceof api.ApiError ? err.message : "Could not create that portfolio.");
    }
  }

  if (loading) return null;

  if (!user) {
    return (
      <div className="container py-5 text-center">
        <p className="mb-3">Log in to build a virtual investment portfolio.</p>
        <Link href="/login" className="btn" style={{ backgroundColor: "#0f5c4a", color: "white" }}>
          Log in
        </Link>
      </div>
    );
  }

  return (
    <div className="container py-5">
      <h1 className="h3 mb-1">Investment Simulator</h1>
      <p className="text-muted mb-4">
        Longer-horizon portfolio practice — set a target allocation, contribute virtual money, and
        explore compounding, dividend and downturn scenarios. Separate from the Trading Practice
        Simulator&apos;s wallet and trades.
      </p>

      {error && <div className="alert alert-danger">{error}</div>}

      <form className="row g-2 align-items-end mb-4" onSubmit={handleCreatePortfolio}>
        <div className="col-auto">
          <label className="form-label mb-0 small">New portfolio name</label>
          <input
            className="form-control"
            value={newPortfolioName}
            onChange={(e) => setNewPortfolioName(e.target.value)}
            placeholder="e.g. Long-term growth"
          />
        </div>
        <div className="col-auto">
          <button className="btn btn-success" type="submit">
            Create portfolio
          </button>
        </div>
      </form>

      {portfolios === null ? (
        <p className="text-muted">Loading…</p>
      ) : portfolios.length === 0 ? (
        <p className="text-muted">No portfolios yet — create one above.</p>
      ) : (
        portfolios.map((portfolio) => (
          <PortfolioCard key={portfolio.id} portfolio={portfolio} onUpdated={replacePortfolio} onError={setError} />
        ))
      )}

      <hr className="my-5" />
      <h2 className="h4 mb-3">Scenario tools</h2>
      <p className="text-muted">
        These are illustrative calculators, not forecasts — every result carries the same
        disclaimer the API returns with it.
      </p>
      <div className="row g-3">
        <div className="col-lg-4">
          <CompoundingTool />
        </div>
        <div className="col-lg-4">
          <DividendTool />
        </div>
        <div className="col-lg-4">
          <DownturnTool />
        </div>
      </div>
    </div>
  );
}

function PortfolioCard({
  portfolio,
  onUpdated,
  onError,
}: {
  portfolio: InvestmentPortfolioSnapshot;
  onUpdated: (p: InvestmentPortfolioSnapshot) => void;
  onError: (message: string) => void;
}) {
  const [allocationRows, setAllocationRows] = useState(
    portfolio.allocations.length > 0
      ? portfolio.allocations.map((a) => ({ symbol: a.symbol, weight: String(a.targetWeightPercent) }))
      : [{ symbol: "", weight: "" }],
  );
  const [contributionAmount, setContributionAmount] = useState("1000");
  const [savingAllocations, setSavingAllocations] = useState(false);
  const [contributing, setContributing] = useState(false);

  function updateRow(index: number, field: "symbol" | "weight", value: string) {
    setAllocationRows((prev) => prev.map((row, i) => (i === index ? { ...row, [field]: value } : row)));
  }

  async function handleSaveAllocations(e: React.FormEvent) {
    e.preventDefault();
    const allocations = allocationRows
      .filter((r) => r.symbol.trim() && r.weight.trim())
      .map((r) => ({ symbol: r.symbol.trim().toUpperCase(), targetWeightPercent: Number(r.weight) }));
    if (allocations.length === 0) return;
    setSavingAllocations(true);
    try {
      const updated = await api.setInvestmentAllocations(portfolio.id, { allocations });
      onUpdated(updated);
    } catch (err) {
      onError(err instanceof api.ApiError ? err.message : "Could not save that allocation.");
    } finally {
      setSavingAllocations(false);
    }
  }

  async function handleContribute(e: React.FormEvent) {
    e.preventDefault();
    const amount = Number(contributionAmount);
    if (!amount || amount <= 0) return;
    setContributing(true);
    try {
      const updated = await api.contributeToPortfolio(portfolio.id, { amount });
      onUpdated(updated);
    } catch (err) {
      onError(err instanceof api.ApiError ? err.message : "Could not contribute that amount.");
    } finally {
      setContributing(false);
    }
  }

  return (
    <div className="card mb-4">
      <div className="card-body">
        <h5 className="card-title">{portfolio.name}</h5>

        <h6 className="mt-3">Target allocation</h6>
        <form onSubmit={handleSaveAllocations}>
          {allocationRows.map((row, index) => (
            <div className="row g-2 mb-2" key={index}>
              <div className="col-4">
                <input
                  className="form-control form-control-sm"
                  aria-label={`Allocation row ${index + 1} symbol`}
                  placeholder="Symbol"
                  value={row.symbol}
                  onChange={(e) => updateRow(index, "symbol", e.target.value)}
                />
              </div>
              <div className="col-4">
                <input
                  className="form-control form-control-sm"
                  type="number"
                  aria-label={`Allocation row ${index + 1} target weight percent`}
                  placeholder="Weight %"
                  value={row.weight}
                  onChange={(e) => updateRow(index, "weight", e.target.value)}
                />
              </div>
            </div>
          ))}
          <div className="d-flex gap-2 mb-3">
            <button
              type="button"
              className="btn btn-sm btn-outline-secondary"
              onClick={() => setAllocationRows((prev) => [...prev, { symbol: "", weight: "" }])}
            >
              + Add instrument
            </button>
            <button type="submit" className="btn btn-sm btn-success" disabled={savingAllocations}>
              {savingAllocations ? "Saving…" : "Save allocation"}
            </button>
          </div>
        </form>

        <h6>Contribute virtual money</h6>
        <form className="d-flex gap-2 mb-4" onSubmit={handleContribute}>
          <input
            className="form-control form-control-sm"
            style={{ maxWidth: 160 }}
            type="number"
            value={contributionAmount}
            onChange={(e) => setContributionAmount(e.target.value)}
          />
          <button type="submit" className="btn btn-sm btn-success" disabled={contributing}>
            {contributing ? "Investing…" : "Contribute"}
          </button>
        </form>

        <h6>Holdings</h6>
        {portfolio.holdings.length === 0 ? (
          <p className="text-muted small">No holdings yet — set an allocation and contribute to start.</p>
        ) : (
          <div className="table-responsive">
            <table className="table table-sm align-middle">
              <thead>
                <tr>
                  <th>Instrument</th>
                  <th>Units</th>
                  <th>Avg cost</th>
                  <th>Current price</th>
                  <th>Value</th>
                  <th>Unrealized P/L</th>
                </tr>
              </thead>
              <tbody>
                {portfolio.holdings.map((holding) => (
                  <tr key={holding.symbol}>
                    <td>{holding.symbol}</td>
                    <td>{Number(holding.units).toFixed(4)}</td>
                    <td>₹{holding.avgCost}</td>
                    <td>
                      {holding.currentPrice ? `₹${holding.currentPrice}` : "—"}{" "}
                      {holding.currentProvenance && <DataProvenanceBadge provenance={holding.currentProvenance} />}
                    </td>
                    <td>{holding.currentValue ? `₹${holding.currentValue}` : "—"}</td>
                    <td className={Number(holding.unrealizedPnl ?? 0) >= 0 ? "text-success" : "text-danger"}>
                      {holding.unrealizedPnl ? `₹${holding.unrealizedPnl}` : "—"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

function CompoundingTool() {
  const [principal, setPrincipal] = useState("100000");
  const [monthlyContribution, setMonthlyContribution] = useState("5000");
  const [annualRatePercent, setAnnualRatePercent] = useState("10");
  const [years, setYears] = useState("10");
  const [result, setResult] = useState<CompoundingProjectionResponse | null>(null);

  async function run(e: React.FormEvent) {
    e.preventDefault();
    const response = await api.projectCompounding({
      principal: Number(principal),
      monthlyContribution: Number(monthlyContribution),
      annualRatePercent: Number(annualRatePercent),
      years: Number(years),
    });
    setResult(response);
  }

  return (
    <div className="card h-100">
      <div className="card-body">
        <h6 className="card-title">Compounding</h6>
        <form onSubmit={run}>
          <div className="mb-2">
            <label className="form-label small mb-0">Starting amount (₹)</label>
            <input className="form-control form-control-sm" type="number" value={principal} onChange={(e) => setPrincipal(e.target.value)} />
          </div>
          <div className="mb-2">
            <label className="form-label small mb-0">Monthly contribution (₹)</label>
            <input
              className="form-control form-control-sm"
              type="number"
              value={monthlyContribution}
              onChange={(e) => setMonthlyContribution(e.target.value)}
            />
          </div>
          <div className="mb-2">
            <label className="form-label small mb-0">Annual rate (%)</label>
            <input
              className="form-control form-control-sm"
              type="number"
              value={annualRatePercent}
              onChange={(e) => setAnnualRatePercent(e.target.value)}
            />
          </div>
          <div className="mb-2">
            <label className="form-label small mb-0">Years</label>
            <input className="form-control form-control-sm" type="number" value={years} onChange={(e) => setYears(e.target.value)} />
          </div>
          <button className="btn btn-sm btn-success" type="submit">
            Project
          </button>
        </form>
        {result && (
          <div className="mt-3">
            <p className="small mb-1">
              After {result.points.at(-1)!.year} years: <strong>₹{result.points.at(-1)!.portfolioValue}</strong>
            </p>
            <p className="small text-muted fst-italic mb-0">{result.disclaimer}</p>
          </div>
        )}
      </div>
    </div>
  );
}

function DividendTool() {
  const [principal, setPrincipal] = useState("100000");
  const [yieldPercent, setYieldPercent] = useState("4");
  const [years, setYears] = useState("10");
  const [reinvest, setReinvest] = useState(true);
  const [result, setResult] = useState<DividendProjectionResponse | null>(null);

  async function run(e: React.FormEvent) {
    e.preventDefault();
    const response = await api.projectDividend({
      principal: Number(principal),
      annualDividendYieldPercent: Number(yieldPercent),
      years: Number(years),
      reinvest,
    });
    setResult(response);
  }

  return (
    <div className="card h-100">
      <div className="card-body">
        <h6 className="card-title">Dividend income</h6>
        <form onSubmit={run}>
          <div className="mb-2">
            <label className="form-label small mb-0">Principal (₹)</label>
            <input className="form-control form-control-sm" type="number" value={principal} onChange={(e) => setPrincipal(e.target.value)} />
          </div>
          <div className="mb-2">
            <label className="form-label small mb-0">Dividend yield (%/yr)</label>
            <input className="form-control form-control-sm" type="number" value={yieldPercent} onChange={(e) => setYieldPercent(e.target.value)} />
          </div>
          <div className="mb-2">
            <label className="form-label small mb-0">Years</label>
            <input className="form-control form-control-sm" type="number" value={years} onChange={(e) => setYears(e.target.value)} />
          </div>
          <div className="form-check mb-2">
            <input
              className="form-check-input"
              type="checkbox"
              id="reinvest"
              checked={reinvest}
              onChange={(e) => setReinvest(e.target.checked)}
            />
            <label className="form-check-label small" htmlFor="reinvest">
              Reinvest dividends
            </label>
          </div>
          <button className="btn btn-sm btn-success" type="submit">
            Project
          </button>
        </form>
        {result && (
          <div className="mt-3">
            <p className="small mb-1">
              After {result.points.at(-1)!.year} years: <strong>₹{result.points.at(-1)!.portfolioValue}</strong> portfolio value,{" "}
              <strong>₹{result.points.at(-1)!.cumulativeDividendsReceived}</strong> dividends received
            </p>
            <p className="small text-muted fst-italic mb-0">{result.disclaimer}</p>
          </div>
        )}
      </div>
    </div>
  );
}

function DownturnTool() {
  const [currentValue, setCurrentValue] = useState("100000");
  const [drawdownPercent, setDrawdownPercent] = useState("30");
  const [result, setResult] = useState<DownturnStressResponse | null>(null);

  async function run(e: React.FormEvent) {
    e.preventDefault();
    const response = await api.projectDownturn({ currentValue: Number(currentValue), drawdownPercent: Number(drawdownPercent) });
    setResult(response);
  }

  return (
    <div className="card h-100">
      <div className="card-body">
        <h6 className="card-title">Downturn stress test</h6>
        <form onSubmit={run}>
          <div className="mb-2">
            <label className="form-label small mb-0">Current portfolio value (₹)</label>
            <input className="form-control form-control-sm" type="number" value={currentValue} onChange={(e) => setCurrentValue(e.target.value)} />
          </div>
          <div className="mb-2">
            <label className="form-label small mb-0">Drawdown (%)</label>
            <input
              className="form-control form-control-sm"
              type="number"
              value={drawdownPercent}
              onChange={(e) => setDrawdownPercent(e.target.value)}
            />
          </div>
          <button className="btn btn-sm btn-success" type="submit">
            Run scenario
          </button>
        </form>
        {result && (
          <div className="mt-3">
            <p className="small mb-1">
              Value after drawdown: <strong>₹{result.valueAfterDrawdown}</strong> (loss ₹{result.lossAmount})
            </p>
            <p className="small mb-1">
              Gain needed to recover: <strong>{result.gainNeededToRecoverPercent}%</strong>
            </p>
            <p className="small text-muted fst-italic mb-0">{result.disclaimer}</p>
          </div>
        )}
      </div>
    </div>
  );
}

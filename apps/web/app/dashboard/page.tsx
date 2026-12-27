"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import type { DashboardSnapshot, WalletSnapshot } from "@finseed/shared-types";
import * as api from "../../lib/api-client";
import { useAuth } from "../providers";

export default function DashboardPage() {
  const { user, loading } = useAuth();
  const [trading, setTrading] = useState<WalletSnapshot | null>(null);
  const [investing, setInvesting] = useState<WalletSnapshot | null>(null);
  const [snapshot, setSnapshot] = useState<DashboardSnapshot | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!user) return;
    let cancelled = false;
    Promise.all([api.getWalletSnapshot("trading_sim"), api.getWalletSnapshot("investment_sim"), api.getDashboardSnapshot()])
      .then(([t, i, d]) => {
        if (cancelled) return;
        setTrading(t);
        setInvesting(i);
        setSnapshot(d);
      })
      .catch((err) => {
        if (!cancelled) setError(err instanceof api.ApiError ? err.message : "Could not load your dashboard.");
      });
    return () => {
      cancelled = true;
    };
  }, [user]);

  if (loading) return null;

  if (!user) {
    return (
      <div className="container py-5 text-center">
        <p className="mb-3">Log in to see your learning progress and virtual portfolio.</p>
        <Link href="/login" className="btn" style={{ backgroundColor: "#0f5c4a", color: "white" }}>
          Log in
        </Link>
      </div>
    );
  }

  return (
    <div className="container py-5">
      <h1 className="h3 mb-1">Welcome back, {user.displayName}</h1>
      <p className="text-muted mb-4">
        A few separate, independently-measured numbers — not one blended score. See
        ARCHITECTURE.md §8 for why there&apos;s no single &ldquo;readiness score&rdquo; here.
      </p>

      {error && <div className="alert alert-danger">{error}</div>}

      <div className="row g-3 mb-4">
        <div className="col-md-4">
          <div className="card h-100">
            <div className="card-body">
              <h5 className="card-title">Trading Practice wallet</h5>
              <p className="display-6">{trading ? `₹${Number(trading.balance).toLocaleString("en-IN")}` : "—"}</p>
              <p className="text-muted small mb-0">Virtual balance — Trading Practice Simulator</p>
            </div>
          </div>
        </div>
        <div className="col-md-4">
          <div className="card h-100">
            <div className="card-body">
              <h5 className="card-title">Investment Simulator wallet</h5>
              <p className="display-6">{investing ? `₹${Number(investing.balance).toLocaleString("en-IN")}` : "—"}</p>
              <p className="text-muted small mb-0">Virtual balance — Investment Simulator</p>
            </div>
          </div>
        </div>
      </div>

      {!snapshot ? (
        <p className="text-muted">Loading your learning dashboard…</p>
      ) : (
        <div className="row g-3">
          <div className="col-md-6">
            <MetricCard title="Knowledge coverage" methodology={snapshot.knowledgeCoverage.methodology}>
              <p className="display-6 mb-0">
                {snapshot.knowledgeCoverage.completedLessons} / {snapshot.knowledgeCoverage.totalLessons}
              </p>
              <p className="text-muted small mb-0">
                {snapshot.knowledgeCoverage.percentComplete}% of lessons completed —{" "}
                <Link href="/academy">keep going</Link>
              </p>
            </MetricCard>
          </div>

          <div className="col-md-6">
            <MetricCard
              title="Quiz accuracy"
              methodology={`${snapshot.quizAccuracy.lessonKnowledgeChecks.methodology} ${snapshot.quizAccuracy.standaloneAssessments.methodology}`}
            >
              <p className="mb-1">
                Lesson knowledge checks:{" "}
                <strong>
                  {snapshot.quizAccuracy.lessonKnowledgeChecks.averageScorePercent === null
                    ? "no attempts yet"
                    : `${snapshot.quizAccuracy.lessonKnowledgeChecks.averageScorePercent}%`}
                </strong>{" "}
                <span className="text-muted small">({snapshot.quizAccuracy.lessonKnowledgeChecks.attempts} attempts)</span>
              </p>
              <p className="mb-1">
                Standalone assessments:{" "}
                <strong>
                  {snapshot.quizAccuracy.standaloneAssessments.averageScorePercent === null
                    ? "no attempts yet"
                    : `${snapshot.quizAccuracy.standaloneAssessments.averageScorePercent}%`}
                </strong>{" "}
                <span className="text-muted small">({snapshot.quizAccuracy.standaloneAssessments.attempts} attempts)</span>
              </p>
              {snapshot.quizAccuracy.standaloneAssessments.byDifficulty.length > 0 && (
                <ul className="small text-muted mb-0">
                  {snapshot.quizAccuracy.standaloneAssessments.byDifficulty.map((d) => (
                    <li key={d.difficulty} className="text-capitalize">
                      {d.difficulty}: {d.averageScorePercent}% ({d.attempts})
                    </li>
                  ))}
                </ul>
              )}
            </MetricCard>
          </div>

          <div className="col-md-6">
            <MetricCard title="Practice activity" methodology={snapshot.practiceActivity.methodology}>
              <p className="mb-1">
                Orders placed: <strong>{snapshot.practiceActivity.ordersPlaced}</strong>
              </p>
              <p className="mb-1">
                Trades executed: <strong>{snapshot.practiceActivity.tradesExecuted}</strong>
              </p>
              <p className="mb-0">
                Open positions: <strong>{snapshot.practiceActivity.openPositions}</strong>
              </p>
            </MetricCard>
          </div>

          <div className="col-md-6">
            <MetricCard title="Reflection habit" methodology={snapshot.reflectionHabit.methodology}>
              <p className="mb-1">
                Journal entries written: <strong>{snapshot.reflectionHabit.journalEntriesWritten}</strong>
              </p>
              <p className="mb-0">
                Trades with a linked journal entry:{" "}
                <strong>
                  {snapshot.reflectionHabit.reflectionRatePercent === null
                    ? "no trades yet"
                    : `${snapshot.reflectionHabit.reflectionRatePercent}%`}
                </strong>{" "}
                <span className="text-muted small">
                  ({snapshot.reflectionHabit.tradesWithJournalReflection} / {snapshot.reflectionHabit.tradesExecuted})
                </span>
              </p>
            </MetricCard>
          </div>
        </div>
      )}
    </div>
  );
}

function MetricCard({ title, methodology, children }: { title: string; methodology: string; children: React.ReactNode }) {
  const [showMethodology, setShowMethodology] = useState(false);
  return (
    <div className="card h-100">
      <div className="card-body">
        <h5 className="card-title d-flex justify-content-between align-items-start">
          {title}
          <button type="button" className="btn btn-sm btn-link p-0 small" onClick={() => setShowMethodology((v) => !v)}>
            How is this calculated?
          </button>
        </h5>
        {showMethodology && <p className="small text-muted fst-italic">{methodology}</p>}
        {children}
      </div>
    </div>
  );
}

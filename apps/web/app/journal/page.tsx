"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import type { JournalEntrySnapshot } from "@finseed/shared-types";
import * as api from "../../lib/api-client";
import { useAuth } from "../providers";

export default function JournalPage() {
  const { user, loading } = useAuth();
  const [entries, setEntries] = useState<JournalEntrySnapshot[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  const [thesis, setThesis] = useState("");
  const [expectation, setExpectation] = useState("");
  const [riskPlan, setRiskPlan] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!user) return;
    let cancelled = false;
    api
      .listJournalEntries()
      .then((result) => {
        if (!cancelled) setEntries(result);
      })
      .catch((err) => {
        if (!cancelled) setError(err instanceof api.ApiError ? err.message : "Could not load your journal.");
      });
    return () => {
      cancelled = true;
    };
  }, [user]);

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    if (!thesis.trim() || !expectation.trim() || !riskPlan.trim()) return;
    setSubmitting(true);
    setError(null);
    try {
      const entry = await api.createJournalEntry({ thesis, expectation, riskPlan });
      setEntries((prev) => [entry, ...(prev ?? [])]);
      setThesis("");
      setExpectation("");
      setRiskPlan("");
    } catch (err) {
      setError(err instanceof api.ApiError ? err.message : "Could not save that entry.");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleReflect(entryId: string, field: "exitReasoning" | "outcome" | "lessonsLearned", value: string) {
    try {
      const updated = await api.updateJournalEntry(entryId, { [field]: value });
      setEntries((prev) => prev?.map((e) => (e.id === entryId ? updated : e)) ?? null);
    } catch (err) {
      setError(err instanceof api.ApiError ? err.message : "Could not save that update.");
    }
  }

  if (loading) return null;

  if (!user) {
    return (
      <div className="container py-5 text-center">
        <p className="mb-3">Log in to keep a trading journal.</p>
        <Link href="/login" className="btn" style={{ backgroundColor: "#0f5c4a", color: "white" }}>
          Log in
        </Link>
      </div>
    );
  }

  return (
    <div className="container py-5">
      <h1 className="h3 mb-1">Trading Journal</h1>
      <p className="text-muted mb-4">
        Record why you entered a simulated trade, your risk plan, what actually happened, and what
        you learned — reflection is the point, not just logging trades.
      </p>

      {error && <div className="alert alert-danger">{error}</div>}

      <form className="card card-body mb-5" onSubmit={handleCreate}>
        <h2 className="h6">New entry</h2>
        <div className="mb-2">
          <label className="form-label">Thesis — why are you taking this trade?</label>
          <textarea className="form-control" rows={2} value={thesis} onChange={(e) => setThesis(e.target.value)} required />
        </div>
        <div className="mb-2">
          <label className="form-label">Expectation — what do you expect to happen?</label>
          <textarea
            className="form-control"
            rows={2}
            value={expectation}
            onChange={(e) => setExpectation(e.target.value)}
            required
          />
        </div>
        <div className="mb-3">
          <label className="form-label">Risk plan — stop-loss / target</label>
          <textarea className="form-control" rows={2} value={riskPlan} onChange={(e) => setRiskPlan(e.target.value)} required />
        </div>
        <button type="submit" className="btn btn-success" disabled={submitting}>
          {submitting ? "Saving…" : "Save entry"}
        </button>
      </form>

      <h2 className="h5">Your entries</h2>
      {entries === null ? (
        <p className="text-muted">Loading…</p>
      ) : entries.length === 0 ? (
        <p className="text-muted">No journal entries yet.</p>
      ) : (
        entries.map((entry) => <JournalEntryCard key={entry.id} entry={entry} onReflect={handleReflect} />)
      )}
    </div>
  );
}

function JournalEntryCard({
  entry,
  onReflect,
}: {
  entry: JournalEntrySnapshot;
  onReflect: (entryId: string, field: "exitReasoning" | "outcome" | "lessonsLearned", value: string) => void;
}) {
  const [exitReasoning, setExitReasoning] = useState(entry.exitReasoning ?? "");
  const [outcome, setOutcome] = useState(entry.outcome ?? "");
  const [lessonsLearned, setLessonsLearned] = useState(entry.lessonsLearned ?? "");

  return (
    <div className="card mb-3">
      <div className="card-body">
        <p className="small text-muted mb-2">{new Date(entry.createdAt).toLocaleString("en-IN")}</p>
        <p className="mb-1">
          <strong>Thesis:</strong> {entry.thesis}
        </p>
        <p className="mb-1">
          <strong>Expectation:</strong> {entry.expectation}
        </p>
        <p className="mb-3">
          <strong>Risk plan:</strong> {entry.riskPlan}
        </p>

        <div className="row g-2">
          <div className="col-md-4">
            <label className="form-label small">Exit reasoning</label>
            <textarea
              className="form-control form-control-sm"
              rows={2}
              value={exitReasoning}
              onChange={(e) => setExitReasoning(e.target.value)}
              onBlur={() => onReflect(entry.id, "exitReasoning", exitReasoning)}
            />
          </div>
          <div className="col-md-4">
            <label className="form-label small">Outcome</label>
            <textarea
              className="form-control form-control-sm"
              rows={2}
              value={outcome}
              onChange={(e) => setOutcome(e.target.value)}
              onBlur={() => onReflect(entry.id, "outcome", outcome)}
            />
          </div>
          <div className="col-md-4">
            <label className="form-label small">Lessons learned</label>
            <textarea
              className="form-control form-control-sm"
              rows={2}
              value={lessonsLearned}
              onChange={(e) => setLessonsLearned(e.target.value)}
              onBlur={() => onReflect(entry.id, "lessonsLearned", lessonsLearned)}
            />
          </div>
        </div>
      </div>
    </div>
  );
}

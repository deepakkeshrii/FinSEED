"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import type { ChallengeSnapshot } from "@finseed/shared-types";
import * as api from "../../lib/api-client";
import { useAuth } from "../providers";

export default function ChallengesPage() {
  const { user, loading } = useAuth();
  const [challenges, setChallenges] = useState<ChallengeSnapshot[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!user) return;
    let cancelled = false;
    api
      .listChallenges()
      .then((result) => {
        if (!cancelled) setChallenges(result);
      })
      .catch((err) => {
        if (!cancelled) setError(err instanceof api.ApiError ? err.message : "Could not load challenges.");
      });
    return () => {
      cancelled = true;
    };
  }, [user]);

  async function handleComplete(slug: string) {
    try {
      const updated = await api.completeChallenge(slug);
      setChallenges((prev) => prev?.map((c) => (c.slug === slug ? updated : c)) ?? null);
    } catch (err) {
      setError(err instanceof api.ApiError ? err.message : "Could not mark that challenge done.");
    }
  }

  if (loading) return null;

  if (!user) {
    return (
      <div className="container py-5 text-center">
        <p className="mb-3">Log in to take on a challenge.</p>
        <Link href="/login" className="btn" style={{ backgroundColor: "#0f5c4a", color: "white" }}>
          Log in
        </Link>
      </div>
    );
  }

  const completedCount = challenges?.filter((c) => c.completed).length ?? 0;

  return (
    <div className="container py-5">
      <h1 className="h3 mb-1">Challenges &amp; Practical Exercises</h1>
      <p className="text-muted mb-4">
        Small, concept-anchored tasks, scored on completion — never on simulated profit. A few are
        checked automatically from your real activity elsewhere in FinSEED; the rest you mark
        done yourself.
      </p>

      {error && <div className="alert alert-danger">{error}</div>}

      {challenges === null ? (
        <p className="text-muted">Loading…</p>
      ) : (
        <>
          <p className="mb-4">
            <strong>
              {completedCount} / {challenges.length}
            </strong>{" "}
            completed
          </p>
          <div className="row g-3">
            {challenges.map((challenge) => (
              <div className="col-md-6" key={challenge.slug}>
                <div className={`card h-100 ${challenge.completed ? "border-success" : ""}`}>
                  <div className="card-body d-flex flex-column">
                    <span className="badge text-bg-secondary align-self-start mb-2">{challenge.concept}</span>
                    <h5 className="card-title">{challenge.title}</h5>
                    <p className="card-text text-muted flex-grow-1">{challenge.description}</p>
                    {challenge.completed ? (
                      <p className="text-success small mb-0">
                        ✓ Completed {challenge.completedAt && new Date(challenge.completedAt).toLocaleDateString("en-IN")}
                      </p>
                    ) : challenge.selfReported ? (
                      <button className="btn btn-sm btn-success align-self-start" onClick={() => handleComplete(challenge.slug)}>
                        Mark as done
                      </button>
                    ) : (
                      <p className="text-muted small mb-0">Completes automatically once you do this in FinSEED.</p>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}

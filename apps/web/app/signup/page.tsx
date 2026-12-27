"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import * as api from "../../lib/api-client";
import { useAuth } from "../providers";

export default function SignupPage() {
  const router = useRouter();
  const { refresh } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      await api.signup({ email, password, displayName });
      await refresh();
      router.push("/dashboard");
    } catch (err) {
      setError(err instanceof api.ApiError ? err.message : "Something went wrong. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="container py-5" style={{ maxWidth: 420 }}>
      <h1 className="h3 mb-4">Create your account</h1>
      <p className="text-muted small mb-4">
        Free, and no real money is ever involved — you&apos;ll start with ₹1,00,000 in virtual trading
        funds.
      </p>
      <form onSubmit={onSubmit}>
        <div className="mb-3">
          <label className="form-label" htmlFor="displayName">
            Name
          </label>
          <input
            id="displayName"
            className="form-control"
            value={displayName}
            onChange={(e) => setDisplayName(e.target.value)}
            required
            minLength={2}
          />
        </div>
        <div className="mb-3">
          <label className="form-label" htmlFor="email">
            Email
          </label>
          <input
            id="email"
            type="email"
            className="form-control"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
        </div>
        <div className="mb-3">
          <label className="form-label" htmlFor="password">
            Password
          </label>
          <input
            id="password"
            type="password"
            className="form-control"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            minLength={8}
          />
        </div>
        {error && <div className="alert alert-danger py-2">{error}</div>}
        <button
          type="submit"
          className="btn w-100"
          style={{ backgroundColor: "#0f5c4a", color: "white" }}
          disabled={submitting}
        >
          {submitting ? "Creating account…" : "Sign up"}
        </button>
      </form>
    </div>
  );
}

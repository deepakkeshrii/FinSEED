"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import type {
  AssessmentAttemptResult,
  AssessmentAttemptSummary,
  QuizDetail,
  QuizSummary,
} from "@finseed/shared-types";
import * as api from "../../lib/api-client";
import { useAuth } from "../providers";

export default function AssessmentsPage() {
  const { user, loading } = useAuth();
  const [quizzes, setQuizzes] = useState<QuizSummary[] | null>(null);
  const [attempts, setAttempts] = useState<AssessmentAttemptSummary[] | null>(null);
  const [activeQuizId, setActiveQuizId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!user) return;
    let cancelled = false;
    Promise.all([api.listQuizzes(), api.listAssessmentAttempts()])
      .then(([q, a]) => {
        if (cancelled) return;
        setQuizzes(q);
        setAttempts(a);
      })
      .catch((err) => {
        if (!cancelled) setError(err instanceof api.ApiError ? err.message : "Could not load assessments.");
      });
    return () => {
      cancelled = true;
    };
  }, [user]);

  function recordAttempt(result: AssessmentAttemptResult, quiz: QuizSummary) {
    setAttempts((prev) => [
      {
        id: result.attemptId,
        quizId: result.quizId,
        quizTitle: quiz.title,
        difficulty: quiz.difficulty,
        score: result.score,
        totalQuestions: result.totalQuestions,
        createdAt: new Date().toISOString(),
      },
      ...(prev ?? []),
    ]);
  }

  if (loading) return null;

  if (!user) {
    return (
      <div className="container py-5 text-center">
        <p className="mb-3">Log in to take a Knowledge Assessment.</p>
        <Link href="/login" className="btn" style={{ backgroundColor: "#0f5c4a", color: "white" }}>
          Log in
        </Link>
      </div>
    );
  }

  const activeQuiz = quizzes?.find((q) => q.id === activeQuizId) ?? null;

  return (
    <div className="container py-5">
      <h1 className="h3 mb-1">Knowledge Assessment</h1>
      <p className="text-muted mb-4">
        Standalone, topic-based quizzes — separate from a lesson&apos;s small knowledge check.
        Every answer is explained, and a wrong one links back to the lesson that covers it.
      </p>

      {error && <div className="alert alert-danger">{error}</div>}

      {activeQuiz ? (
        <QuizRunner
          quiz={activeQuiz}
          onExit={() => setActiveQuizId(null)}
          onSubmitted={(result) => recordAttempt(result, activeQuiz)}
        />
      ) : (
        <>
          <div className="row g-3 mb-5">
            {quizzes === null ? (
              <p className="text-muted">Loading…</p>
            ) : quizzes.length === 0 ? (
              <p className="text-muted">No assessments have been published yet.</p>
            ) : (
              quizzes.map((quiz) => (
                <div className="col-md-6" key={quiz.id}>
                  <div className="card h-100">
                    <div className="card-body d-flex flex-column">
                      <span className="badge text-bg-secondary align-self-start mb-2 text-capitalize">
                        {quiz.difficulty}
                      </span>
                      <h5 className="card-title">{quiz.title}</h5>
                      <p className="card-text text-muted flex-grow-1">{quiz.description}</p>
                      <p className="small text-muted mb-3">{quiz.questionCount} questions</p>
                      <button className="btn btn-success align-self-start" onClick={() => setActiveQuizId(quiz.id)}>
                        Start
                      </button>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>

          <h2 className="h5">Your attempts</h2>
          {attempts === null ? (
            <p className="text-muted">Loading…</p>
          ) : attempts.length === 0 ? (
            <p className="text-muted">No attempts yet.</p>
          ) : (
            <div className="table-responsive">
              <table className="table table-sm align-middle">
                <thead>
                  <tr>
                    <th>Quiz</th>
                    <th>Difficulty</th>
                    <th>Score</th>
                    <th>When</th>
                  </tr>
                </thead>
                <tbody>
                  {attempts.map((attempt) => (
                    <tr key={attempt.id}>
                      <td>{attempt.quizTitle}</td>
                      <td className="text-capitalize">{attempt.difficulty}</td>
                      <td>
                        {attempt.score} / {attempt.totalQuestions}
                      </td>
                      <td>{new Date(attempt.createdAt).toLocaleString("en-IN")}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </>
      )}
    </div>
  );
}

function QuizRunner({
  quiz,
  onExit,
  onSubmitted,
}: {
  quiz: QuizSummary;
  onExit: () => void;
  onSubmitted: (result: AssessmentAttemptResult) => void;
}) {
  const [detail, setDetail] = useState<QuizDetail | null>(null);
  const [selections, setSelections] = useState<Record<string, string>>({});
  const [result, setResult] = useState<AssessmentAttemptResult | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    api
      .getQuiz(quiz.id)
      .then((d) => {
        if (!cancelled) setDetail(d);
      })
      .catch((err) => {
        if (!cancelled) setError(err instanceof api.ApiError ? err.message : "Could not load this quiz.");
      });
    return () => {
      cancelled = true;
    };
  }, [quiz.id]);

  async function handleSubmit() {
    if (!detail) return;
    const answers = detail.questions.map((q) => ({ questionId: q.id, optionId: selections[q.id]! }));
    if (answers.some((a) => !a.optionId)) {
      setError("Answer every question before submitting.");
      return;
    }
    setSubmitting(true);
    setError(null);
    try {
      const outcome = await api.submitAssessmentAttempt(quiz.id, { answers });
      setResult(outcome);
      onSubmitted(outcome);
    } catch (err) {
      setError(err instanceof api.ApiError ? err.message : "Could not submit this attempt.");
    } finally {
      setSubmitting(false);
    }
  }

  if (error && !detail) {
    return (
      <div className="alert alert-danger">
        {error} <button className="btn btn-link" onClick={onExit}>Back to assessments</button>
      </div>
    );
  }

  if (!detail) {
    return <p className="text-muted">Loading…</p>;
  }

  if (result) {
    return (
      <div>
        <h2 className="h4 mb-1">{detail.title} — results</h2>
        <p className="mb-4">
          You scored <strong>{result.score} / {result.totalQuestions}</strong>.
        </p>
        {result.answers.map((answer) => (
          <div key={answer.questionId} className={`card mb-2 ${answer.isCorrect ? "border-success" : "border-danger"}`}>
            <div className="card-body">
              <p className="mb-1 fw-semibold">{answer.question}</p>
              <p className={`mb-1 small ${answer.isCorrect ? "text-success" : "text-danger"}`}>
                {answer.isCorrect ? "Correct" : "Not quite"}
              </p>
              <p className="mb-1 small">{answer.explanation}</p>
              {!answer.isCorrect && answer.remediationLessonSlug && (
                <Link href={`/academy/${answer.remediationLessonSlug}`} className="small">
                  Review the lesson on this →
                </Link>
              )}
            </div>
          </div>
        ))}
        <button className="btn btn-outline-secondary mt-3" onClick={onExit}>
          Back to assessments
        </button>
      </div>
    );
  }

  return (
    <div>
      <h2 className="h4 mb-3">{detail.title}</h2>
      {error && <div className="alert alert-danger">{error}</div>}
      {detail.questions.map((question, index) => (
        <div className="card mb-3" key={question.id}>
          <div className="card-body">
            <p className="fw-semibold mb-2">
              {index + 1}. {question.question}
            </p>
            {question.options.map((option) => (
              <div className="form-check" key={option.id}>
                <input
                  className="form-check-input"
                  type="radio"
                  name={question.id}
                  id={option.id}
                  checked={selections[question.id] === option.id}
                  onChange={() => setSelections((prev) => ({ ...prev, [question.id]: option.id }))}
                />
                <label className="form-check-label" htmlFor={option.id}>
                  {option.text}
                </label>
              </div>
            ))}
          </div>
        </div>
      ))}
      <div className="d-flex gap-2">
        <button className="btn btn-success" onClick={handleSubmit} disabled={submitting}>
          {submitting ? "Submitting…" : "Submit answers"}
        </button>
        <button className="btn btn-outline-secondary" onClick={onExit}>
          Cancel
        </button>
      </div>
    </div>
  );
}

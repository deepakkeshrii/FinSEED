"use client";

import { useState } from "react";
import type { QuizResult } from "@finseed/shared-types";
import * as api from "../lib/api-client";
import { useAuth } from "../app/providers";

/**
 * Only the question text and option labels are passed in as props — never
 * correctOptionIndex or explanation. Those are graded server-side (ContentService,
 * against the trusted @finseed/content data) and only revealed in the response to an
 * actual submission, so they can never leak into the page's initial HTML/JS payload.
 */
interface StrippedQuestion {
  question: string;
  options: string[];
}

export function LessonInteractions({
  lessonSlug,
  questions,
}: {
  lessonSlug: string;
  questions: StrippedQuestion[];
}) {
  const { user } = useAuth();
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [result, setResult] = useState<QuizResult | null>(null);
  const [progressStatus, setProgressStatus] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  if (!user) {
    return (
      <div className="alert alert-light border">Log in to track your progress and take this lesson&apos;s quiz.</div>
    );
  }

  const allAnswered = questions.every((_, index) => answers[index] !== undefined);

  async function submitQuiz() {
    setError(null);
    setSubmitting(true);
    try {
      const input = {
        answers: questions.map((_, questionIndex) => ({ questionIndex, optionIndex: answers[questionIndex] })),
      };
      setResult(await api.submitLessonQuiz(lessonSlug, input));
    } catch (err) {
      setError(err instanceof api.ApiError ? err.message : "Could not submit the quiz. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  async function markComplete() {
    setError(null);
    try {
      const snapshot = await api.setLessonProgress(lessonSlug, "completed");
      setProgressStatus(snapshot.status);
    } catch (err) {
      setError(err instanceof api.ApiError ? err.message : "Could not update your progress.");
    }
  }

  return (
    <div className="border rounded p-4 mt-4">
      <h2 className="h5 mb-3">Knowledge check</h2>
      {questions.map((q, questionIndex) => {
        const questionResult = result?.results.find((r) => r.questionIndex === questionIndex);
        return (
          <div className="mb-4" key={questionIndex}>
            <p className="fw-semibold mb-2">{q.question}</p>
            {q.options.map((option, optionIndex) => (
              <div className="form-check" key={optionIndex}>
                <input
                  className="form-check-input"
                  type="radio"
                  name={`question-${questionIndex}`}
                  id={`q${questionIndex}-o${optionIndex}`}
                  disabled={!!result}
                  checked={answers[questionIndex] === optionIndex}
                  onChange={() => setAnswers((prev) => ({ ...prev, [questionIndex]: optionIndex }))}
                />
                <label className="form-check-label" htmlFor={`q${questionIndex}-o${optionIndex}`}>
                  {option}
                  {questionResult && optionIndex === questionResult.correctOptionIndex && (
                    <span className="text-success ms-2">✓ correct answer</span>
                  )}
                </label>
              </div>
            ))}
            {questionResult && (
              <div className={`alert ${questionResult.isCorrect ? "alert-success" : "alert-warning"} mt-2 py-2`}>
                {questionResult.isCorrect ? "Correct! " : "Not quite. "}
                {questionResult.explanation}
              </div>
            )}
          </div>
        );
      })}

      {error && <div className="alert alert-danger py-2">{error}</div>}

      {!result ? (
        <button className="btn btn-outline-secondary" disabled={!allAnswered || submitting} onClick={() => void submitQuiz()}>
          {submitting ? "Submitting…" : "Submit answers"}
        </button>
      ) : (
        <p className="fw-semibold">
          Score: {result.score} / {result.totalQuestions}
        </p>
      )}

      <div className="mt-4 pt-3 border-top">
        <button
          className="btn"
          style={{ backgroundColor: "#0f5c4a", color: "white" }}
          onClick={() => void markComplete()}
        >
          {progressStatus === "completed" ? "Marked complete ✓" : "Mark lesson complete"}
        </button>
      </div>
    </div>
  );
}

import { describe, expect, it } from "vitest";
import { challenges, courses, glossaryTerms, guidanceArticles, lessons, marketFundamentals } from "./index.js";

describe("content integrity", () => {
  it("has no duplicate course slugs", () => {
    const slugs = courses.map((c) => c.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
  });

  it("has no duplicate lesson slugs", () => {
    const slugs = lessons.map((l) => l.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
  });

  it("has no duplicate glossary slugs", () => {
    const slugs = glossaryTerms.map((g) => g.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
  });

  it("every lesson references a course that exists", () => {
    const courseSlugs = new Set(courses.map((c) => c.slug));
    for (const lesson of lessons) {
      expect(courseSlugs.has(lesson.courseSlug), `${lesson.slug} -> ${lesson.courseSlug}`).toBe(true);
    }
  });

  it("every lesson's glossary references resolve to a real term", () => {
    const termSlugs = new Set(glossaryTerms.map((g) => g.slug));
    for (const lesson of lessons) {
      for (const termSlug of lesson.glossaryTermSlugs) {
        expect(termSlugs.has(termSlug), `${lesson.slug} references missing glossary term "${termSlug}"`).toBe(true);
      }
    }
  });

  it("every lesson has at least one knowledge-check question with exactly one correct option", () => {
    for (const lesson of lessons) {
      expect(lesson.knowledgeCheck.length, `${lesson.slug} has no knowledge check`).toBeGreaterThan(0);
      for (const question of lesson.knowledgeCheck) {
        expect(question.correctOptionIndex, `${lesson.slug}: "${question.question}"`).toBeGreaterThanOrEqual(0);
        expect(question.correctOptionIndex).toBeLessThan(question.options.length);
      }
    }
  });

  it("every lesson has at least one common mistake listed", () => {
    for (const lesson of lessons) {
      expect(lesson.commonMistakes.length, lesson.slug).toBeGreaterThan(0);
    }
  });

  it("each course's lessons have contiguous order indices starting at 1", () => {
    for (const course of courses) {
      const orderIndices = lessons
        .filter((l) => l.courseSlug === course.slug)
        .map((l) => l.orderIndex)
        .sort((a, b) => a - b);
      expect(orderIndices, course.slug).toEqual(orderIndices.map((_, i) => i + 1));
    }
  });

  it("has no duplicate market fundamentals symbols", () => {
    const symbols = marketFundamentals.map((f) => f.symbol);
    expect(new Set(symbols).size).toBe(symbols.length);
  });

  it("every market fundamentals entry carries the illustrative-data disclaimer", () => {
    for (const entry of marketFundamentals) {
      expect(entry.note.length, entry.symbol).toBeGreaterThan(0);
    }
  });

  it("has no duplicate challenge slugs", () => {
    const slugs = challenges.map((c) => c.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
  });

  it("has no duplicate guidance article slugs, and every article has sections and takeaways", () => {
    const slugs = guidanceArticles.map((a) => a.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
    for (const article of guidanceArticles) {
      expect(article.sections.length, article.slug).toBeGreaterThan(0);
      expect(article.keyTakeaways.length, article.slug).toBeGreaterThan(0);
    }
  });
});

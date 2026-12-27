export * from "./types.js";
export { marketFundamentals, getMarketFundamentalsBySymbol } from "./market-fundamentals.js";
export { challenges, getChallengeBySlug } from "./challenges.js";
export { guidanceArticles, getGuidanceArticleBySlug } from "./guidance.js";
import { level1Course, level1Lessons } from "./courses/level-1.js";
import { level2Course, level2Lessons } from "./courses/level-2.js";
import { level3Course, level3Lessons } from "./courses/level-3.js";
import { level4Course, level4Lessons } from "./courses/level-4.js";
import { level5Course, level5Lessons } from "./courses/level-5.js";
import { glossaryTerms as glossaryTermList } from "./glossary.js";
import type { CourseContent, LessonContent } from "./types.js";

export const courses: CourseContent[] = [level1Course, level2Course, level3Course, level4Course, level5Course];
export const lessons: LessonContent[] = [
  ...level1Lessons,
  ...level2Lessons,
  ...level3Lessons,
  ...level4Lessons,
  ...level5Lessons,
];
export const glossaryTerms = glossaryTermList;

export function getCourseBySlug(slug: string): CourseContent | undefined {
  return courses.find((course) => course.slug === slug);
}

export function getLessonsByCourse(courseSlug: string): LessonContent[] {
  return lessons.filter((lesson) => lesson.courseSlug === courseSlug).sort((a, b) => a.orderIndex - b.orderIndex);
}

export function getLessonBySlug(slug: string): LessonContent | undefined {
  return lessons.find((lesson) => lesson.slug === slug);
}

export function getGlossaryTermBySlug(slug: string) {
  return glossaryTerms.find((term) => term.slug === slug);
}

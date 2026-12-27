import Link from "next/link";
import { notFound } from "next/navigation";
import { getGlossaryTermBySlug, getLessonBySlug, getLessonsByCourse, lessons } from "@finseed/content";
import { LessonInteractions } from "../../../components/LessonInteractions";

export function generateStaticParams() {
  return lessons.map((lesson) => ({ lessonSlug: lesson.slug }));
}

export default async function LessonPage(props: PageProps<"/academy/[lessonSlug]">) {
  const { lessonSlug } = await props.params;
  const lesson = getLessonBySlug(lessonSlug);
  if (!lesson) notFound();

  const courseLessons = getLessonsByCourse(lesson.courseSlug);
  const position = courseLessons.findIndex((l) => l.slug === lesson.slug);
  const previous = position > 0 ? courseLessons[position - 1] : undefined;
  const next = position < courseLessons.length - 1 ? courseLessons[position + 1] : undefined;

  const sections: { heading: string; body: string | string[] }[] = [
    { heading: "The simple explanation", body: lesson.simpleExplanation },
    { heading: "A real-world analogy", body: lesson.realWorldAnalogy },
    { heading: "An Indian stock-market example", body: lesson.indianMarketExample },
    { heading: "Worked example", body: lesson.demonstration },
    { heading: "Practice exercise", body: lesson.practiceExercise },
    { heading: "Common mistakes", body: lesson.commonMistakes },
    { heading: "Risk explanation", body: lesson.riskExplanation },
  ];

  return (
    <div className="container py-5" style={{ maxWidth: 760 }}>
      <p className="text-muted small mb-1">
        {lesson.level === 1 ? "Level 1: Complete Beginner" : "Level 2: Stock Market Fundamentals"} · Lesson{" "}
        {position + 1} of {courseLessons.length}
      </p>
      <h1 className="h3 mb-4">{lesson.title}</h1>

      {sections.map((section) => (
        <section className="mb-4" key={section.heading}>
          <h2 className="h6 text-uppercase text-muted">{section.heading}</h2>
          {Array.isArray(section.body) ? (
            <ul>
              {section.body.map((item, i) => (
                <li key={i}>{item}</li>
              ))}
            </ul>
          ) : (
            <p>{section.body}</p>
          )}
        </section>
      ))}

      {lesson.glossaryTermSlugs.length > 0 && (
        <section className="mb-4">
          <h2 className="h6 text-uppercase text-muted">Terms used in this lesson</h2>
          <div className="d-flex flex-wrap gap-2">
            {lesson.glossaryTermSlugs.map((slug) => {
              const term = getGlossaryTermBySlug(slug);
              return (
                <Link key={slug} href={`/academy/glossary#${slug}`} className="badge text-bg-light border text-decoration-none">
                  {term?.term ?? slug}
                </Link>
              );
            })}
          </div>
        </section>
      )}

      <LessonInteractions
        lessonSlug={lesson.slug}
        questions={lesson.knowledgeCheck.map((q) => ({ question: q.question, options: q.options }))}
      />

      <div className="d-flex justify-content-between mt-5 pt-3 border-top">
        {previous ? <Link href={`/academy/${previous.slug}`}>&larr; {previous.title}</Link> : <span />}
        {next ? <Link href={`/academy/${next.slug}`}>{next.title} &rarr;</Link> : <span />}
      </div>
    </div>
  );
}

import Link from "next/link";
import { courses, getLessonsByCourse } from "@finseed/content";

export default function AcademyPage() {
  return (
    <div className="container py-5">
      <h1 className="h3 mb-2">Learning Academy</h1>
      <p className="text-muted mb-4">
        Start at Level 1 even if you already know a little — every lesson builds on the last.{" "}
        <Link href="/academy/glossary">Browse the glossary</Link> any time you hit an unfamiliar term.
      </p>

      {courses.map((course) => {
        const lessons = getLessonsByCourse(course.slug);
        return (
          <div className="card mb-4" key={course.slug}>
            <div className="card-body">
              <h2 className="h5 card-title">{course.title}</h2>
              <p className="text-muted">{course.summary}</p>
              <ol className="list-group list-group-numbered">
                {lessons.map((lesson) => (
                  <li className="list-group-item" key={lesson.slug}>
                    <Link href={`/academy/${lesson.slug}`}>{lesson.title}</Link>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        );
      })}
    </div>
  );
}

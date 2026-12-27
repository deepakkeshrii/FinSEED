import { guidanceArticles } from "@finseed/content";

export default function RealWorldPage() {
  return (
    <div className="container py-5" style={{ maxWidth: 820 }}>
      <h1 className="h3 mb-3">Real-World Readiness Guidance</h1>
      <div className="alert alert-warning">
        Educational only. FinSEED never transfers your data, portfolios or orders to any
        broker automatically, and finishing this section — or anything else in FinSEED — does
        not guarantee investment success. Rules, charges and registrations change; verify anything
        real-money-related directly from SEBI&apos;s or the exchanges&apos; own official resources
        before acting on it.
      </div>

      <nav className="mb-5">
        <p className="fw-semibold mb-2">On this page</p>
        <ul className="list-unstyled">
          {guidanceArticles.map((article) => (
            <li key={article.slug} className="mb-1">
              <a href={`#${article.slug}`}>{article.title}</a>
            </li>
          ))}
        </ul>
      </nav>

      {guidanceArticles.map((article) => (
        <section id={article.slug} key={article.slug} className="mb-5">
          <h2 className="h4">{article.title}</h2>
          <p className="text-muted">{article.summary}</p>
          {article.sections.map((section) => (
            <div className="mb-3" key={section.heading}>
              <h3 className="h6">{section.heading}</h3>
              <p className="mb-0">{section.body}</p>
            </div>
          ))}
          <div className="card card-body bg-light">
            <p className="fw-semibold small mb-2">Key takeaways</p>
            <ul className="mb-0 small">
              {article.keyTakeaways.map((point) => (
                <li key={point}>{point}</li>
              ))}
            </ul>
          </div>
        </section>
      ))}
    </div>
  );
}

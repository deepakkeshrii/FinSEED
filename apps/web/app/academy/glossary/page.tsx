import { glossaryTerms } from "@finseed/content";

export default function GlossaryPage() {
  const sorted = [...glossaryTerms].sort((a, b) => a.term.localeCompare(b.term));

  return (
    <div className="container py-5" style={{ maxWidth: 760 }}>
      <h1 className="h3 mb-4">Glossary</h1>
      <dl>
        {sorted.map((term) => (
          <div className="mb-3" id={term.slug} key={term.slug}>
            <dt>{term.term}</dt>
            <dd className="text-muted mb-0">{term.definition}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

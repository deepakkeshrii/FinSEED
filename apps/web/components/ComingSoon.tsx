export function ComingSoon({ title, blurb, phase }: { title: string; blurb: string; phase: string }) {
  return (
    <div className="container py-5" style={{ maxWidth: 640 }}>
      <h1 className="h3 mb-3">{title}</h1>
      <p className="text-muted">{blurb}</p>
      <p className="small text-muted fst-italic">Ships in {phase} — see ARCHITECTURE.md §9.</p>
    </div>
  );
}

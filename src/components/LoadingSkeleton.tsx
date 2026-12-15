export function LoadingSkeleton({ title }: { title?: string }) {
  return (
    <div className="container" style={{ paddingBlock: "48px" }}>
      <div className="sci-card">
        <span className="sci-code">LOADING // SYSTEM DATA</span>
        {title && <h3>{title}</h3>}
        <p className="muted">Synchronizing records from PostgreSQL...</p>
      </div>
    </div>
  );
}

export default function Faq({ items }: { items: [string, string][] }) {
  return (
    <div className="card" style={{ padding: "4px 18px" }}>
      {items.map(([q, a]) => (
        <details key={q} style={{ borderBottom: "1px solid var(--line)", padding: "14px 0" }}>
          <summary style={{ cursor: "pointer", fontWeight: 600 }}>{q}</summary>
          <p className="muted" style={{ marginTop: 8 }}>{a}</p>
        </details>
      ))}
    </div>
  );
}

import { money } from "../utils";

export default function Summary({ summary }) {
  if (!summary) return null;
  const max = Math.max(...summary.by_category.map((c) => Number(c.total)), 1);
  const monthName = new Date(summary.month + "-01").toLocaleString("en-IN", { month: "long", year: "numeric" });

  return (
    <section className="panel">
      <p className="muted">Spent in {monthName}</p>
      <p className="total">{money(summary.month_total)}</p>
      {summary.by_category.length === 0 ? (
        <p className="muted">No expenses this month yet.</p>
      ) : (
        <ul className="bars">
          {summary.by_category.map((c) => (
            <li key={c.category}>
              <div className="bar-label"><span>{c.category}</span><strong>{money(c.total)}</strong></div>
              <div className="bar-track"><div className="bar-fill" style={{ width: `${(Number(c.total) / max) * 100}%` }} /></div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

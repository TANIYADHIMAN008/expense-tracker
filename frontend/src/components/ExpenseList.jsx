import { formatDate, money } from "../utils";

export default function ExpenseList({ expenses, onEdit, onDelete }) {
  if (expenses.length === 0) {
    return <p className="empty">No expenses found. Add one, or widen your filters.</p>;
  }
  return (
    <ul className="expenses">
      {expenses.map((e) => (
        <li key={e.id}>
          <div className="expense-main">
            <strong>{e.title}</strong>
            <span className="muted">{formatDate(e.date)} · {e.category.name}{e.note ? ` · ${e.note}` : ""}</span>
          </div>
          <span className="amount">{money(e.amount)}</span>
          <div className="row-actions">
            <button className="btn small" onClick={() => onEdit(e)}>Edit</button>
            <button className="btn small danger" onClick={() => onDelete(e)}>Delete</button>
          </div>
        </li>
      ))}
    </ul>
  );
}

import { useState } from "react";
import { getErrorMessage } from "../api/axios";

const today = () => new Date().toISOString().slice(0, 10);

export default function ExpenseForm({ categories, expense, onSave, onCancel }) {
  const [form, setForm] = useState({
    title: expense?.title ?? "",
    amount: expense?.amount ?? "",
    category_id: expense?.category.id ?? categories[0]?.id ?? "",
    date: expense?.date ?? today(),
    note: expense?.note ?? "",
  });
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const set = (field) => (e) => setForm({ ...form, [field]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.title.trim()) return setError("Title is required.");
    if (!(Number(form.amount) > 0)) return setError("Amount must be greater than 0.");
    if (!form.date) return setError("Pick a date.");
    setSaving(true);
    try {
      await onSave({ ...form, title: form.title.trim(), amount: Number(form.amount), category_id: Number(form.category_id), note: form.note.trim() || null });
    } catch (err) {
      setError(getErrorMessage(err));
      setSaving(false);
    }
  };

  return (
    <div className="modal-backdrop" onClick={onCancel}>
      <form className="modal" onClick={(e) => e.stopPropagation()} onSubmit={handleSubmit} noValidate>
        <h2>{expense ? "Edit expense" : "Add expense"}</h2>
        {error && <div className="alert">{error}</div>}
        <label>Title<input value={form.title} onChange={set("title")} autoFocus /></label>
        <div className="row">
          <label>Amount<input type="number" step="0.01" min="0" value={form.amount} onChange={set("amount")} /></label>
          <label>Date<input type="date" value={form.date} onChange={set("date")} /></label>
        </div>
        <label>Category
          <select value={form.category_id} onChange={set("category_id")}>
            {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
        </label>
        <label>Note (optional)<textarea rows="2" value={form.note} onChange={set("note")} /></label>
        <div className="actions">
          <button type="button" className="btn" onClick={onCancel}>Cancel</button>
          <button className="btn primary" disabled={saving}>{saving ? "Saving…" : "Save expense"}</button>
        </div>
      </form>
    </div>
  );
}

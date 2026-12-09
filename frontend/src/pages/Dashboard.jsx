import { useCallback, useEffect, useState } from "react";
import api, { getErrorMessage } from "../api/axios";
import ExpenseForm from "../components/ExpenseForm";
import ExpenseList from "../components/ExpenseList";
import Summary from "../components/Summary";
import { useAuth } from "../context/AuthContext";

const EMPTY_FILTERS = { category_id: "", from: "", to: "" };

export default function Dashboard() {
  const { user, logout } = useAuth();
  const [expenses, setExpenses] = useState([]);
  const [categories, setCategories] = useState([]);
  const [summary, setSummary] = useState(null);
  const [filters, setFilters] = useState(EMPTY_FILTERS);
  const [editing, setEditing] = useState(null); // null = closed, {} = new, expense = edit
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const params = (f) => Object.fromEntries(Object.entries(f).filter(([, v]) => v));

  const load = useCallback(async (f) => {
    setLoading(true);
    setError("");
    try {
      const [exp, sum] = await Promise.all([
        api.get("/api/expenses", { params: params(f) }),
        api.get("/api/expenses/summary"),
      ]);
      setExpenses(exp.data);
      setSummary(sum.data);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    api.get("/api/categories").then((res) => setCategories(res.data)).catch((err) => setError(getErrorMessage(err)));
    load(EMPTY_FILTERS);
  }, [load]);

  const applyFilters = (next) => {
    setFilters(next);
    load(next);
  };

  const handleSave = async (data) => {
    if (editing?.id) await api.put(`/api/expenses/${editing.id}`, data);
    else await api.post("/api/expenses", data);
    setEditing(null);
    load(filters);
  };

  const handleDelete = async (expense) => {
    if (!window.confirm(`Delete "${expense.title}"?`)) return;
    try {
      await api.delete(`/api/expenses/${expense.id}`);
      load(filters);
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  const exportCsv = async () => {
    try {
      const res = await api.get("/api/expenses/export", { params: params(filters), responseType: "blob" });
      const url = URL.createObjectURL(res.data);
      const a = document.createElement("a");
      a.href = url;
      a.download = "expenses.csv";
      a.click();
      URL.revokeObjectURL(url);
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  return (
    <div className="shell">
      <header className="topbar">
        <h1>Expense Tracker</h1>
        <div className="topbar-right">
          <span className="muted">{user?.name}</span>
          <button className="btn" onClick={logout}>Log out</button>
        </div>
      </header>

      {error && <div className="alert">{error}</div>}

      <div className="layout">
        <aside><Summary summary={summary} /></aside>

        <section className="panel">
          <div className="filters">
            <select value={filters.category_id} onChange={(e) => applyFilters({ ...filters, category_id: e.target.value })} aria-label="Category">
              <option value="">All categories</option>
              {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
            <input type="date" value={filters.from} max={filters.to || undefined} onChange={(e) => applyFilters({ ...filters, from: e.target.value })} aria-label="From date" />
            <input type="date" value={filters.to} min={filters.from || undefined} onChange={(e) => applyFilters({ ...filters, to: e.target.value })} aria-label="To date" />
            <button className="btn" onClick={() => applyFilters(EMPTY_FILTERS)}>Clear</button>
            <span className="spacer" />
            <button className="btn" onClick={exportCsv}>Export CSV</button>
            <button className="btn primary" onClick={() => setEditing({})} disabled={!categories.length}>Add expense</button>
          </div>

          {loading ? <p className="muted">Loading expenses…</p> : (
            <ExpenseList expenses={expenses} onEdit={setEditing} onDelete={handleDelete} />
          )}
        </section>
      </div>

      {editing && (
        <ExpenseForm
          categories={categories}
          expense={editing.id ? editing : null}
          onSave={handleSave}
          onCancel={() => setEditing(null)}
        />
      )}
    </div>
  );
}

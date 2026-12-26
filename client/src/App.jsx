import { useEffect, useState } from "react";
import "./App.css";

const categories = ["Appliance", "Plumbing", "Electrical", "Cleaning", "Other"];

function dateInputValue(value) {
  return value ? new Date(value).toISOString().slice(0, 10) : "";
}

function formatDate(value) {
  return new Intl.DateTimeFormat(undefined, {
    dateStyle: "medium",
    timeZone: "UTC",
  }).format(new Date(value));
}

async function api(path, options = {}) {
  const response = await fetch(path, {
    ...options,
    headers: options.body
      ? { "Content-Type": "application/json", ...options.headers }
      : options.headers,
  });
  const result = await response.json();

  if (!response.ok) {
    const fields = Object.entries(result.error?.fields ?? {})
      .map(([field, message]) => `${field}: ${message}`)
      .join(" ");
    throw new Error([result.error?.message, fields].filter(Boolean).join(" "));
  }

  return result;
}

function emptyForm() {
  return {
    title: "",
    category: categories[0],
    intervalDays: "30",
    nextDueDate: dateInputValue(new Date()),
    notes: "",
  };
}

export default function App() {
  const [tasks, setTasks] = useState([]);
  const [stats, setStats] = useState({ total: 0, overdue: 0, upcoming: 0, totalSpent: 0 });
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [costs, setCosts] = useState({});
  const [historyId, setHistoryId] = useState(null);
  const [history, setHistory] = useState([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  async function refresh() {
    const [taskList, summary] = await Promise.all([
      api("/api/tasks"),
      api("/api/stats"),
    ]);
    setTasks(taskList);
    setStats(summary);
  }

  useEffect(() => {
    refresh()
      .catch((requestError) => setError(requestError.message))
      .finally(() => setLoading(false));
  }, []);

  function updateField(event) {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
  }

  async function saveTask(event) {
    event.preventDefault();
    setError("");
    const payload = {
      ...form,
      intervalDays: Number(form.intervalDays),
    };

    try {
      await api(editingId ? `/api/tasks/${editingId}` : "/api/tasks", {
        method: editingId ? "PATCH" : "POST",
        body: JSON.stringify(payload),
      });
      setForm(emptyForm());
      setEditingId(null);
      await refresh();
    } catch (requestError) {
      setError(requestError.message);
    }
  }

  function editTask(task) {
    setEditingId(task._id);
    setForm({
      title: task.title,
      category: task.category,
      intervalDays: String(task.intervalDays),
      nextDueDate: dateInputValue(task.nextDueDate),
      notes: task.notes ?? "",
    });
  }

  async function removeTask(task) {
    setError("");
    try {
      await api(`/api/tasks/${task._id}`, { method: "DELETE" });
      if (editingId === task._id) {
        setEditingId(null);
        setForm(emptyForm());
      }
      if (historyId === task._id) {
        setHistoryId(null);
        setHistory([]);
      }
      await refresh();
    } catch (requestError) {
      setError(requestError.message);
    }
  }

  async function completeTask(event, task) {
    event.preventDefault();
    setError("");
    const cost = costs[task._id];

    try {
      await api(`/api/tasks/${task._id}/complete`, {
        method: "POST",
        body: JSON.stringify({
          dueDate: task.nextDueDate,
          ...(cost === undefined || cost === "" ? {} : { cost: Number(cost) }),
        }),
      });
      setCosts((current) => ({ ...current, [task._id]: "" }));
      await refresh();
      if (historyId === task._id) {
        setHistory(await api(`/api/tasks/${task._id}/history`));
      }
    } catch (requestError) {
      setError(requestError.message);
    }
  }

  async function toggleHistory(task) {
    setError("");
    if (historyId === task._id) {
      setHistoryId(null);
      setHistory([]);
      return;
    }

    try {
      setHistory(await api(`/api/tasks/${task._id}/history`));
      setHistoryId(task._id);
    } catch (requestError) {
      setError(requestError.message);
    }
  }

  return (
    <main className="app-shell">
      <header className="page-header">
        <div>
          <p className="eyebrow">HOME CARE</p>
          <h1>Household Maintenance Log</h1>
          <p className="subtitle">Keep recurring home tasks on schedule.</p>
        </div>
      </header>

      <section className="summary" aria-label="Maintenance summary">
        <article><span>Total tasks</span><strong>{stats.total}</strong></article>
        <article><span>Overdue</span><strong>{stats.overdue}</strong></article>
        <article><span>Due within 7 days</span><strong>{stats.upcoming}</strong></article>
        <article><span>Total spent</span><strong>{Number(stats.totalSpent).toFixed(2)}</strong></article>
      </section>

      {error && <p className="message error" role="alert">{error}</p>}

      <div className="content-grid">
        <section className="panel">
          <div className="section-heading">
            <div>
              <p className="eyebrow">{editingId ? "UPDATE TASK" : "NEW TASK"}</p>
              <h2>{editingId ? "Edit maintenance task" : "Add a task"}</h2>
            </div>
          </div>
          <form className="task-form" onSubmit={saveTask}>
            <label>
              Title
              <input name="title" value={form.title} onChange={updateField} required maxLength="120" />
            </label>
            <div className="form-row">
              <label>
                Category
                <select name="category" value={form.category} onChange={updateField}>
                  {categories.map((category) => <option key={category}>{category}</option>)}
                </select>
              </label>
              <label>
                Repeat every (days)
                <input
                  name="intervalDays"
                  type="number"
                  min="1"
                  step="1"
                  value={form.intervalDays}
                  onChange={updateField}
                  required
                />
              </label>
            </div>
            <label>
              Next due date
              <input
                name="nextDueDate"
                type="date"
                value={form.nextDueDate}
                onChange={updateField}
                required
              />
            </label>
            <label>
              Notes <span className="optional">Optional</span>
              <textarea name="notes" value={form.notes} onChange={updateField} rows="3" />
            </label>
            <div className="form-actions">
              <button type="submit">{editingId ? "Save changes" : "Add task"}</button>
              {editingId && (
                <button
                  className="button-secondary"
                  type="button"
                  onClick={() => {
                    setEditingId(null);
                    setForm(emptyForm());
                  }}
                >
                  Cancel
                </button>
              )}
            </div>
          </form>
        </section>

        <section className="panel task-panel">
          <div className="section-heading">
            <div>
              <p className="eyebrow">YOUR SCHEDULE</p>
              <h2>Maintenance tasks</h2>
            </div>
            <span className="task-count">{tasks.length}</span>
          </div>
          {loading ? (
            <p className="empty-state">Loading tasks…</p>
          ) : tasks.length === 0 ? (
            <p className="empty-state">No tasks yet. Add one to start your schedule.</p>
          ) : (
            <ul className="task-list">
              {tasks.map((task) => (
                <li className="task-card" key={task._id}>
                  <div className="task-topline">
                    <div>
                      <span className="category">{task.category}</span>
                      <h3>{task.title}</h3>
                    </div>
                    <span className="due-date">{formatDate(task.nextDueDate)}</span>
                  </div>
                  <p className="task-meta">Every {task.intervalDays} days</p>
                  {task.notes && <p className="task-notes">{task.notes}</p>}
                  <form className="complete-form" onSubmit={(event) => completeTask(event, task)}>
                    <label>
                      Cost
                      <input
                        aria-label={`Completion cost for ${task.title}`}
                        type="number"
                        min="0"
                        step="0.01"
                        placeholder="0.00"
                        value={costs[task._id] ?? ""}
                        onChange={(event) =>
                          setCosts((current) => ({ ...current, [task._id]: event.target.value }))
                        }
                      />
                    </label>
                    <button type="submit">Mark complete</button>
                  </form>
                  <div className="task-actions">
                    <button className="text-button" type="button" onClick={() => editTask(task)}>Edit</button>
                    <button className="text-button" type="button" onClick={() => toggleHistory(task)}>
                      {historyId === task._id ? "Hide history" : "History"}
                    </button>
                    <button className="text-button danger-text" type="button" onClick={() => removeTask(task)}>Delete</button>
                  </div>
                  {historyId === task._id && (
                    <div className="history">
                      <h4>Completion history</h4>
                      {history.length === 0 ? (
                        <p>No completions recorded.</p>
                      ) : (
                        <ul>
                          {history.map((entry) => (
                            <li key={entry._id}>
                              {formatDate(entry.completedAt)} · due {formatDate(entry.dueDate)} · {Number(entry.cost).toFixed(2)}
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>
                  )}
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </main>
  );
}

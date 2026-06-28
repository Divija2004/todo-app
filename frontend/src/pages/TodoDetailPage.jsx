import { useState, useEffect } from 'react';
import {
  fetchTodo,
  updateTodo,
  deleteTodo,
  getListUrl,
} from '../api';

const PRIORITIES = ['low', 'medium', 'high'];

function PriorityBadge({ priority }) {
  return <span className={`badge badge-${priority}`}>{priority}</span>;
}

function getQueryId() {
  const params = new URLSearchParams(window.location.search);
  return params.get('id');
}

export default function TodoDetailPage() {
  const id = getQueryId();
  const [todo, setTodo] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({
    title: '',
    description: '',
    priority: 'medium',
    dueDate: '',
    tags: '',
    completed: false,
  });

  useEffect(() => {
    if (!id) {
      setError('No todo ID provided. Use ?id=... in the URL.');
      setLoading(false);
      return;
    }

    async function load() {
      try {
        setLoading(true);
        setError('');
        const data = await fetchTodo(id);
        setTodo(data);
        setForm({
          title: data.title,
          description: data.description || '',
          priority: data.priority,
          dueDate: data.dueDate?.slice(0, 10) || '',
          tags: data.tags?.join(', ') || '',
          completed: data.completed,
        });
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }

    load();
  }, [id]);

  const handleSave = async (e) => {
    e.preventDefault();
    if (!form.title.trim()) {
      setError('Title is required');
      return;
    }
    try {
      setError('');
      const tags = form.tags
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean);
      const updated = await updateTodo(id, {
        title: form.title,
        description: form.description,
        priority: form.priority,
        dueDate: form.dueDate || null,
        tags,
        completed: form.completed,
      });
      setTodo(updated);
      setEditing(false);
    } catch (err) {
      setError(err.message);
    }
  };

  const handleDelete = async () => {
    if (!window.confirm('Delete this todo permanently?')) return;
    try {
      await deleteTodo(id);
      window.location.href = getListUrl();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleToggle = async () => {
    try {
      const updated = await updateTodo(id, { completed: !todo.completed });
      setTodo(updated);
      setForm((f) => ({ ...f, completed: updated.completed }));
    } catch (err) {
      setError(err.message);
    }
  };

  const isOverdue =
    todo?.dueDate && !todo.completed && new Date(todo.dueDate) < new Date();

  return (
    <div className="app">
      <header className="header">
        <a href={getListUrl()} className="back-link">← Back to list</a>
        <h1>Todo Detail</h1>
      </header>

      <main className="container">
        {error && <p className="error banner">{error}</p>}

        {loading ? (
          <p className="loading">Loading todo...</p>
        ) : !todo ? (
          <p className="empty">Todo not found.</p>
        ) : editing ? (
          <form className="card detail-card" onSubmit={handleSave}>
            <h2>Edit Todo</h2>
            <label>
              Title *
              <input
                type="text"
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
              />
            </label>
            <label>
              Description
              <textarea
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                rows={4}
              />
            </label>
            <div className="form-row">
              <label>
                Priority
                <select
                  value={form.priority}
                  onChange={(e) => setForm({ ...form, priority: e.target.value })}
                >
                  {PRIORITIES.map((p) => (
                    <option key={p} value={p}>{p}</option>
                  ))}
                </select>
              </label>
              <label>
                Due date
                <input
                  type="date"
                  value={form.dueDate}
                  onChange={(e) => setForm({ ...form, dueDate: e.target.value })}
                />
              </label>
            </div>
            <label>
              Tags (comma-separated)
              <input
                type="text"
                value={form.tags}
                onChange={(e) => setForm({ ...form, tags: e.target.value })}
              />
            </label>
            <label className="checkbox-label">
              <input
                type="checkbox"
                checked={form.completed}
                onChange={(e) => setForm({ ...form, completed: e.target.checked })}
              />
              Mark as completed
            </label>
            <div className="form-actions">
              <button type="submit" className="btn btn-primary">Save</button>
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => setEditing(false)}
              >
                Cancel
              </button>
            </div>
          </form>
        ) : (
          <article className="card detail-card">
            <div className="detail-header">
              <h2 className={todo.completed ? 'completed-text' : ''}>
                {todo.title}
              </h2>
              <div className="detail-actions">
                <button type="button" className="btn" onClick={handleToggle}>
                  {todo.completed ? 'Mark Active' : 'Mark Complete'}
                </button>
                <button type="button" className="btn" onClick={() => setEditing(true)}>
                  Edit
                </button>
                <button type="button" className="btn btn-danger" onClick={handleDelete}>
                  Delete
                </button>
              </div>
            </div>

            <div className="detail-status">
              <span className={`status-badge ${todo.completed ? 'done' : 'open'}`}>
                {todo.completed ? 'Completed' : 'Active'}
              </span>
              <PriorityBadge priority={todo.priority} />
            </div>

            {todo.description && (
              <section className="detail-section">
                <h3>Description</h3>
                <p>{todo.description}</p>
              </section>
            )}

            <section className="detail-section">
              <h3>Details</h3>
              <dl className="detail-meta">
                <dt>Due date</dt>
                <dd className={isOverdue ? 'overdue' : ''}>
                  {todo.dueDate
                    ? new Date(todo.dueDate).toLocaleDateString()
                    : 'Not set'}
                  {isOverdue && ' (overdue)'}
                </dd>
                <dt>Tags</dt>
                <dd>
                  {todo.tags?.length
                    ? todo.tags.map((tag) => (
                        <span key={tag} className="tag">{tag}</span>
                      ))
                    : 'None'}
                </dd>
                <dt>Created</dt>
                <dd>{new Date(todo.createdAt).toLocaleString()}</dd>
                <dt>Last updated</dt>
                <dd>{new Date(todo.updatedAt).toLocaleString()}</dd>
                <dt>ID</dt>
                <dd><code>{todo.id}</code></dd>
              </dl>
            </section>
          </article>
        )}
      </main>
    </div>
  );
}

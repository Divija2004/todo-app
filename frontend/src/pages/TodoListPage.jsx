import { useState, useEffect, useCallback } from 'react';
import {
  fetchTodos,
  createTodo,
  updateTodo,
  deleteTodo,
  getTodoDetailUrl,
} from '../api';

const PRIORITIES = ['low', 'medium', 'high'];
const FILTERS = [
  { value: 'all', label: 'All' },
  { value: 'active', label: 'Active' },
  { value: 'completed', label: 'Completed' },
];

function PriorityBadge({ priority }) {
  return <span className={`badge badge-${priority}`}>{priority}</span>;
}

function TodoForm({ onSubmit, onCancel, initial = null }) {
  const [title, setTitle] = useState(initial?.title || '');
  const [description, setDescription] = useState(initial?.description || '');
  const [priority, setPriority] = useState(initial?.priority || 'medium');
  const [dueDate, setDueDate] = useState(initial?.dueDate?.slice(0, 10) || '');
  const [tagsInput, setTagsInput] = useState(
    initial?.tags?.join(', ') || ''
  );
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!title.trim()) {
      setError('Title is required');
      return;
    }
    setError('');
    const tags = tagsInput
      .split(',')
      .map((t) => t.trim())
      .filter(Boolean);
    await onSubmit({
      title,
      description,
      priority,
      dueDate: dueDate || null,
      tags,
    });
  };

  return (
    <form className="todo-form card" onSubmit={handleSubmit}>
      <h3>{initial ? 'Edit Todo' : 'New Todo'}</h3>
      {error && <p className="error">{error}</p>}
      <label>
        Title *
        <input
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="What needs to be done?"
        />
      </label>
      <label>
        Description
        <textarea
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Add details..."
          rows={3}
        />
      </label>
      <div className="form-row">
        <label>
          Priority
          <select value={priority} onChange={(e) => setPriority(e.target.value)}>
            {PRIORITIES.map((p) => (
              <option key={p} value={p}>{p}</option>
            ))}
          </select>
        </label>
        <label>
          Due date
          <input
            type="date"
            value={dueDate}
            onChange={(e) => setDueDate(e.target.value)}
          />
        </label>
      </div>
      <label>
        Tags (comma-separated)
        <input
          type="text"
          value={tagsInput}
          onChange={(e) => setTagsInput(e.target.value)}
          placeholder="work, personal"
        />
      </label>
      <div className="form-actions">
        <button type="submit" className="btn btn-primary">
          {initial ? 'Save' : 'Add Todo'}
        </button>
        {onCancel && (
          <button type="button" className="btn btn-secondary" onClick={onCancel}>
            Cancel
          </button>
        )}
      </div>
    </form>
  );
}

function TodoItem({ todo, onToggle, onDelete, onEdit }) {
  const isOverdue =
    todo.dueDate && !todo.completed && new Date(todo.dueDate) < new Date();

  return (
    <li className={`todo-item ${todo.completed ? 'completed' : ''}`}>
      <input
        type="checkbox"
        checked={todo.completed}
        onChange={() => onToggle(todo)}
        aria-label={`Mark "${todo.title}" as ${todo.completed ? 'active' : 'complete'}`}
      />
      <div className="todo-content">
        <a href={getTodoDetailUrl(todo.id)} className="todo-title">
          {todo.title}
        </a>
        {todo.description && (
          <p className="todo-desc">{todo.description}</p>
        )}
        <div className="todo-meta">
          <PriorityBadge priority={todo.priority} />
          {todo.dueDate && (
            <span className={`due-date ${isOverdue ? 'overdue' : ''}`}>
              Due: {new Date(todo.dueDate).toLocaleDateString()}
            </span>
          )}
          {todo.tags?.map((tag) => (
            <span key={tag} className="tag">{tag}</span>
          ))}
        </div>
      </div>
      <div className="todo-actions">
        <button
          type="button"
          className="btn btn-sm"
          onClick={() => onEdit(todo)}
          aria-label="Edit"
        >
          Edit
        </button>
        <button
          type="button"
          className="btn btn-sm btn-danger"
          onClick={() => onDelete(todo.id)}
          aria-label="Delete"
        >
          Delete
        </button>
      </div>
    </li>
  );
}

export default function TodoListPage() {
  const [todos, setTodos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filter, setFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editingTodo, setEditingTodo] = useState(null);

  const loadTodos = useCallback(async () => {
    try {
      setLoading(true);
      setError('');
      const params = {};
      if (filter !== 'all') params.status = filter;
      if (search.trim()) params.search = search.trim();
      const data = await fetchTodos(params);
      setTodos(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [filter, search]);

  useEffect(() => {
    loadTodos();
  }, [loadTodos]);

  const handleCreate = async (data) => {
    await createTodo(data);
    setShowForm(false);
    loadTodos();
  };

  const handleUpdate = async (data) => {
    await updateTodo(editingTodo.id, data);
    setEditingTodo(null);
    loadTodos();
  };

  const handleToggle = async (todo) => {
    await updateTodo(todo.id, { completed: !todo.completed });
    loadTodos();
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this todo?')) return;
    await deleteTodo(id);
    loadTodos();
  };

  const activeCount = todos.filter((t) => !t.completed).length;

  return (
    <div className="app">
      <header className="header">
        <h1>Todo List</h1>
        <p className="subtitle">Organize your tasks efficiently</p>
      </header>

      <main className="container">
        {error && <p className="error banner">{error}</p>}

        <div className="toolbar">
          <input
            type="search"
            className="search-input"
            placeholder="Search todos..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <div className="filter-group">
            {FILTERS.map((f) => (
              <button
                key={f.value}
                type="button"
                className={`btn btn-filter ${filter === f.value ? 'active' : ''}`}
                onClick={() => setFilter(f.value)}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>

        {!showForm && !editingTodo && (
          <button
            type="button"
            className="btn btn-primary add-btn"
            onClick={() => setShowForm(true)}
          >
            + Add Todo
          </button>
        )}

        {showForm && (
          <TodoForm onSubmit={handleCreate} onCancel={() => setShowForm(false)} />
        )}

        {editingTodo && (
          <TodoForm
            initial={editingTodo}
            onSubmit={handleUpdate}
            onCancel={() => setEditingTodo(null)}
          />
        )}

        <section className="todo-section card">
          <div className="section-header">
            <h2>Tasks</h2>
            <span className="count">{activeCount} active</span>
          </div>

          {loading ? (
            <p className="loading">Loading todos...</p>
          ) : todos.length === 0 ? (
            <p className="empty">No todos found. Create one above!</p>
          ) : (
            <ul className="todo-list">
              {todos.map((todo) => (
                <TodoItem
                  key={todo.id}
                  todo={todo}
                  onToggle={handleToggle}
                  onDelete={handleDelete}
                  onEdit={setEditingTodo}
                />
              ))}
            </ul>
          )}
        </section>
      </main>
    </div>
  );
}

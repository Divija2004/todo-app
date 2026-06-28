const express = require('express');
const cors = require('cors');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3001;
const DATA_FILE = path.join(__dirname, 'data', 'todos.json');

app.use(cors());
app.use(express.json());

function readTodos() {
  const raw = fs.readFileSync(DATA_FILE, 'utf-8');
  return JSON.parse(raw);
}

function writeTodos(todos) {
  fs.writeFileSync(DATA_FILE, JSON.stringify(todos, null, 2));
}

function generateId() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
}

// GET /api/todos — list all todos (optional filters: status, search, tag)
app.get('/api/todos', (req, res) => {
  let todos = readTodos();
  const { status, search, tag } = req.query;

  if (status === 'active') {
    todos = todos.filter((t) => !t.completed);
  } else if (status === 'completed') {
    todos = todos.filter((t) => t.completed);
  }

  if (search) {
    const q = search.toLowerCase();
    todos = todos.filter(
      (t) =>
        t.title.toLowerCase().includes(q) ||
        (t.description && t.description.toLowerCase().includes(q))
    );
  }

  if (tag) {
    todos = todos.filter((t) => t.tags && t.tags.includes(tag));
  }

  todos.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  res.json(todos);
});

// GET /api/todos/:id — get a single todo
app.get('/api/todos/:id', (req, res) => {
  const todos = readTodos();
  const todo = todos.find((t) => t.id === req.params.id);
  if (!todo) {
    return res.status(404).json({ error: 'Todo not found' });
  }
  res.json(todo);
});

// POST /api/todos — create a todo
app.post('/api/todos', (req, res) => {
  const { title, description, priority, dueDate, tags } = req.body;

  if (!title || !title.trim()) {
    return res.status(400).json({ error: 'Title is required' });
  }

  const now = new Date().toISOString();
  const todo = {
    id: generateId(),
    title: title.trim(),
    description: description?.trim() || '',
    completed: false,
    priority: priority || 'medium',
    dueDate: dueDate || null,
    tags: Array.isArray(tags) ? tags : [],
    createdAt: now,
    updatedAt: now,
  };

  const todos = readTodos();
  todos.push(todo);
  writeTodos(todos);
  res.status(201).json(todo);
});

// PUT /api/todos/:id — update a todo
app.put('/api/todos/:id', (req, res) => {
  const todos = readTodos();
  const index = todos.findIndex((t) => t.id === req.params.id);
  if (index === -1) {
    return res.status(404).json({ error: 'Todo not found' });
  }

  const existing = todos[index];
  const { title, description, completed, priority, dueDate, tags } = req.body;

  if (title !== undefined && !title.trim()) {
    return res.status(400).json({ error: 'Title cannot be empty' });
  }

  const updated = {
    ...existing,
    title: title !== undefined ? title.trim() : existing.title,
    description: description !== undefined ? description.trim() : existing.description,
    completed: completed !== undefined ? completed : existing.completed,
    priority: priority !== undefined ? priority : existing.priority,
    dueDate: dueDate !== undefined ? dueDate : existing.dueDate,
    tags: tags !== undefined ? tags : existing.tags,
    updatedAt: new Date().toISOString(),
  };

  todos[index] = updated;
  writeTodos(todos);
  res.json(updated);
});

// DELETE /api/todos/:id — delete a todo
app.delete('/api/todos/:id', (req, res) => {
  const todos = readTodos();
  const index = todos.findIndex((t) => t.id === req.params.id);
  if (index === -1) {
    return res.status(404).json({ error: 'Todo not found' });
  }

  const deleted = todos[index];
  todos.splice(index, 1);
  writeTodos(todos);
  res.json(deleted);
});

app.listen(PORT, () => {
  console.log(`Todo API running at http://localhost:${PORT}`);
});

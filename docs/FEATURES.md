# Features & Functionality

This document lists every feature implemented in the Todo Application. Features not listed here are not part of the submission.

## Frontend — Todo List Page (`index.html`)

### View todos

- Display all todos in a list with title, description preview, priority, due date, and tags.
- Show count of active (non-completed) todos.
- Link each todo title to its detail page (`todo.html?id=...`).

### Create todos

- Add a new todo via the **+ Add Todo** button and form.
- Required field: **title**.
- Optional fields: **description**, **priority** (low / medium / high), **due date**, **tags** (comma-separated).

### Edit todos

- Edit any todo inline on the list page via the **Edit** button.
- Same fields as create.

### Complete / uncomplete todos

- Toggle completion with a checkbox on each list item.
- Completed todos show strikethrough styling.

### Delete todos

- Delete a todo from the list with confirmation dialog.

### Filter todos

- Filter by status: **All**, **Active**, **Completed**.

### Search todos

- Search by title or description using the search input (live filter on each keystroke).

### Priority indicators

- Color-coded badges for low (blue), medium (yellow), and high (red) priority.

### Due date display

- Show due dates on list items.
- Highlight overdue dates in red for incomplete todos.

### Tags

- Display tags on each todo item.
- Tags can be added when creating or editing.

---

## Frontend — Todo Detail Page (`todo.html`)

### Query parameter routing

- Page reads the todo ID from the URL query parameter: `?id=<todo-id>`.
- Shows an error if no ID is provided or the todo does not exist.

### View full todo details

- Title, description, completion status, priority, due date, tags.
- Metadata: created at, last updated, and todo ID.

### Edit todo

- Full edit form on the detail page with all fields including completion status.

### Toggle completion

- **Mark Complete** / **Mark Active** button without entering edit mode.

### Delete todo

- Delete with confirmation; redirects to the list page after deletion.

### Navigation

- **Back to list** link returns to `index.html` (full page navigation).

---

## Backend — REST API

### CRUD operations

| Operation | Endpoint | Description |
|-----------|----------|-------------|
| List | `GET /api/todos` | Return all todos |
| Read | `GET /api/todos/:id` | Return one todo by ID |
| Create | `POST /api/todos` | Create a new todo |
| Update | `PUT /api/todos/:id` | Update an existing todo |
| Delete | `DELETE /api/todos/:id` | Delete a todo |

### List filters (query parameters)

- `status=active` — only incomplete todos
- `status=completed` — only completed todos
- `search=<text>` — match title or description
- `tag=<tag>` — filter by tag

### Data model

Each todo has:

| Field | Type | Description |
|-------|------|-------------|
| `id` | string | Unique identifier (auto-generated) |
| `title` | string | Task title (required) |
| `description` | string | Optional details |
| `completed` | boolean | Completion status |
| `priority` | string | `low`, `medium`, or `high` |
| `dueDate` | string \| null | ISO date string or null |
| `tags` | string[] | List of tag strings |
| `createdAt` | string | ISO timestamp |
| `updatedAt` | string | ISO timestamp |

### Persistence

- All todos are stored in `backend/data/todos.json`.
- File is read on each request and written on create/update/delete.
- A sample todo is included for first-run testing.

### Validation

- Title is required on create; empty titles are rejected (400).
- Missing todo ID returns 404.
- CORS enabled for frontend development.

---

## Multi-Page Architecture

- Two separate HTML files: `index.html` and `todo.html`.
- Each page loads its own React entry point (`main-list.jsx`, `main-detail.jsx`).
- No client-side router; navigation uses standard browser page loads.
- Vite build produces separate bundles per page.

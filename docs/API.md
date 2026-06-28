# API Reference

Base URL: `http://localhost:3001`

All responses are JSON. Request bodies for POST/PUT must be JSON with `Content-Type: application/json`.

---

## List todos

```
GET /api/todos
```

### Query parameters

| Parameter | Type | Description |
|-----------|------|-------------|
| `status` | string | `active` or `completed` |
| `search` | string | Search in title and description |
| `tag` | string | Filter by exact tag match |

### Response `200`

```json
[
  {
    "id": "1",
    "title": "Buy groceries",
    "description": "Milk, eggs, bread",
    "completed": false,
    "priority": "medium",
    "dueDate": "2026-07-01",
    "tags": ["personal"],
    "createdAt": "2026-06-28T10:00:00.000Z",
    "updatedAt": "2026-06-28T10:00:00.000Z"
  }
]
```

---

## Get a single todo

```
GET /api/todos/:id
```

### Response `200`

Single todo object.

### Response `404`

```json
{ "error": "Todo not found" }
```

---

## Create a todo

```
POST /api/todos
```

### Request body

```json
{
  "title": "Buy groceries",
  "description": "Milk, eggs, bread",
  "priority": "medium",
  "dueDate": "2026-07-01",
  "tags": ["personal", "shopping"]
}
```

| Field | Required | Default |
|-------|----------|---------|
| `title` | yes | — |
| `description` | no | `""` |
| `priority` | no | `"medium"` |
| `dueDate` | no | `null` |
| `tags` | no | `[]` |

### Response `201`

Created todo object with generated `id`, `createdAt`, and `updatedAt`.

### Response `400`

```json
{ "error": "Title is required" }
```

---

## Update a todo

```
PUT /api/todos/:id
```

### Request body

Any subset of fields:

```json
{
  "title": "Updated title",
  "completed": true
}
```

### Response `200`

Updated todo object with new `updatedAt`.

### Response `404`

```json
{ "error": "Todo not found" }
```

### Response `400`

```json
{ "error": "Title cannot be empty" }
```

---

## Delete a todo

```
DELETE /api/todos/:id
```

### Response `200`

Deleted todo object.

### Response `404`

```json
{ "error": "Todo not found" }
```

---

## Example curl commands

```bash
# List all todos
curl http://localhost:3001/api/todos

# List active todos
curl "http://localhost:3001/api/todos?status=active"

# Get one todo
curl http://localhost:3001/api/todos/1

# Create a todo
curl -X POST http://localhost:3001/api/todos \
  -H "Content-Type: application/json" \
  -d '{"title":"New task","priority":"high","tags":["work"]}'

# Mark complete
curl -X PUT http://localhost:3001/api/todos/1 \
  -H "Content-Type: application/json" \
  -d '{"completed":true}'

# Delete
curl -X DELETE http://localhost:3001/api/todos/1
```

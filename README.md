# Todo Application

A full-stack todo application with a multi-page React frontend and an Express.js REST API. Data is persisted to a JSON file on disk.

## Project Structure

```
todo-app/
├── backend/          # Express API server
├── frontend/         # React multi-page app (Vite)
├── docs/             # Feature and API documentation
└── README.md
```

## Quick Start

### Prerequisites

- Node.js 18+

### 1. Start the backend

```bash
cd backend
npm install
npm start
```

The API runs at **http://localhost:3001**.

### 2. Start the frontend

```bash
cd frontend
npm install
npm run dev
```

The app runs at **http://localhost:5173**.

- **Todo list:** http://localhost:5173/index.html
- **Todo detail:** http://localhost:5173/todo.html?id=<todo-id>

## Pages

This is a **multi-page application (MPA)**, not a single-page app. Each page has its own HTML entry point and JavaScript bundle:

| Page | URL | Description |
|------|-----|-------------|
| Todo List | `/index.html` | View, create, edit, filter, and search todos |
| Todo Detail | `/todo.html?id={id}` | View and manage a single todo by ID |

Navigation between pages uses standard HTML links (`<a href>`), causing full page loads.

## Documentation

- [Features](docs/FEATURES.md) — All implemented features and functionality
- [API Reference](docs/API.md) — REST API endpoints and examples

## Tech Stack

| Layer | Technology |
|-------|------------|
| Frontend | React 18, Vite (multi-page mode) |
| Backend | Node.js, Express.js |
| Storage | JSON file (`backend/data/todos.json`) |

## License

MIT

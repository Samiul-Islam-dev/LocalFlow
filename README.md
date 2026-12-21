# LocalFlow

Zero-login task and expense tracker. Kanban board for tasks, income and expense ledger with summary, search and category filter. Public workspace, no accounts.

## Tech Stack

- Client: React (Vite), Context API with useReducer, Tailwind CSS, native HTML5 drag and drop
- Server: Node.js, Express, Mongoose, dotenv, cors
- Database: MongoDB (Atlas or local)

## Local Setup

Requirements: Node.js 18 or newer and a MongoDB connection string.

```
cd server
cp .env.example .env
npm install
npm run dev
```

Edit `server/.env` and set `MONGO_URI`. The API runs on http://localhost:5000.

```
cd client
cp .env.example .env
npm install
npm run dev
```

The client runs on http://localhost:5173. `VITE_API_URL` in `client/.env` must point to the API.

Production build of the client: `npm run build` inside `client/`.

## API Endpoints

Base path: `/api`

| Method | Path | Description |
|--------|------|-------------|
| GET | /health | Service and database status |
| GET | /tasks | List tasks |
| POST | /tasks | Create task (title, status, priority, dueDate) |
| PUT | /tasks/:id | Update task fields |
| DELETE | /tasks/:id | Delete task |
| GET | /expenses | List entries |
| POST | /expenses | Create entry (title, amount, type, category, date) |
| DELETE | /expenses/:id | Delete entry |

Errors return JSON in the form `{ "message": "..." }` with status 400 (validation), 404 (not found) or 500.

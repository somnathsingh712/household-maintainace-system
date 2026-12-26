# Household Maintenance Log

A small household maintenance tracker built with MongoDB, Express, React, Vite, and Node.js. It has no authentication.

## Requirements

- Node.js 20.19 or newer.
- MongoDB. Completion and deletion operations use transactions, so the database must be a replica set (MongoDB Atlas clusters are replica sets).

## Configure and run

Create `server/.env` with your MongoDB connection string and optional port:

```env
MONGODB_URI=mongodb+srv://<username>:<password>@<cluster-host>/?retryWrites=true&w=majority
MONGODB_DB_NAME=household-maintenance
PORT=5000
```

Install and start the server:

```powershell
cd server
npm install
npm run dev
```

In another terminal, install and start the client:

```powershell
cd client
npm install
npm run dev
```

Open the local URL printed by Vite. Its development server proxies `/api` requests to `http://localhost:5000`.

## API

All errors use `{ "error": { "message": "...", "fields": {} } }`.

| Method | Path | Purpose |
| --- | --- | --- |
| GET | `/api/tasks` | List tasks |
| POST | `/api/tasks` | Create a task |
| GET | `/api/tasks/:id` | Get a task |
| PATCH | `/api/tasks/:id` | Update task fields |
| DELETE | `/api/tasks/:id` | Delete a task and its completion history |
| POST | `/api/tasks/:id/complete` | Complete the task due date, with `{ "dueDate": "...", "cost": 0 }` |
| GET | `/api/tasks/:id/history` | List completion records |
| GET | `/api/stats` | Return `{ total, overdue, upcoming, totalSpent }` |

Task fields: `title`, `category` (`Appliance`, `Plumbing`, `Electrical`, `Cleaning`, or `Other`), `intervalDays` (integer of at least 1), `nextDueDate`, and optional `notes`. Completion cost is optional and defaults to zero; it cannot be negative. `upcoming` includes tasks due from the start of the current UTC day through seven days after that day.

## Tests

The API tests use Jest, Supertest, and an in-memory MongoDB replica set. They do not connect to Atlas:

```powershell
cd server
npm test
```

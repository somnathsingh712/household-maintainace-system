# Household Maintenance Log

A MERN application for tracking recurring home maintenance, such as AC servicing or water tank cleaning. It shows what is due, records completed work and its cost, and schedules the next due date automatically.

##Live Link: https://household-maintainace-system.vercel.app/

## Features

- Add, edit and delete maintenance tasks
- Categories: Appliance, Plumbing, Electrical, Cleaning, Other
- Mark a task complete with its cost
- Completion history for each task
- Dashboard with total tasks, overdue tasks, tasks due within 7 days and total spent
- Input validation and consistent API error responses

## Technologies

- **Frontend:** React, Vite, CSS
- **Backend:** Node.js, Express
- **Database:** MongoDB Atlas, Mongoose
- **Testing:** Jest, Supertest, in-memory MongoDB replica set

## Architecture

```
React (client) → Express REST API (server) → Mongoose → MongoDB
```

```
client/          React application
server/
  src/
    config/      Database connection
    models/      Task and CompletionLog schemas
    controllers/ Request handling
    routes/      API routes
    middleware/  Error handling
  test/          API tests
SPEC.md          Data model, API and business rules
```

### Data model

| Collection | Fields |
|---|---|
| Task | title, category, intervalDays, nextDueDate, notes |
| CompletionLog | taskId, dueDate, completedAt, cost |

A unique index on `taskId` and `dueDate` prevents the same due date being recorded twice.

### Completing a task

1. The request must match the task's current due date, otherwise the API returns `409`.
2. A completion log is created.
3. The next due date is set to the completion date plus `intervalDays`.

These changes run in a transaction.

## API

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/tasks` | List tasks |
| POST | `/api/tasks` | Create a task |
| GET | `/api/tasks/:id` | Get a task |
| PATCH | `/api/tasks/:id` | Update a task |
| DELETE | `/api/tasks/:id` | Delete a task and its history |
| POST | `/api/tasks/:id/complete` | Complete a task (`dueDate`, `cost`) |
| GET | `/api/tasks/:id/history` | Get completion history |
| GET | `/api/stats` | Get dashboard totals |

Errors are returned as:

```json
{ "error": { "message": "...", "fields": {} } }
```

## Setup

**Requirements:** Node.js 20.19 or newer, and a MongoDB Atlas cluster.

```bash
git clone https://github.com/YOUR-USERNAME/YOUR-REPO.git
cd YOUR-REPO

cd server
npm install

cd ../client
npm install
```

Create `server/.env`:

```
PORT=5000
MONGODB_URI=mongodb+srv://USERNAME:PASSWORD@CLUSTER.mongodb.net/maintenance
```

Add your IP address under Network Access in Atlas.

## Running the application

In the first terminal:

```bash
cd server
npm run dev
```

In a second terminal:

```bash
cd client
npm run dev
```

Open http://localhost:5173.

## Testing

```bash
cd server
npm test
```

The tests use an in-memory database, not Atlas. They cover:

- Creating tasks, validating updates, and handling invalid and missing IDs
- Completing a task, recording history and updating totals
- Deleting a task together with its completion logs

## Screenshots

![Dashboard](screenshots/dashboard.png)
![Completion history](screenshots/history.png)
![Validation error](screenshots/validation.png)

## Known limitations

- No user authentication, so all data is shared
- Repeat intervals are in days, not calendar months
- The server sets public DNS servers (`8.8.8.8`, `1.1.1.1`) to work around an SRV lookup failure, which may not suit restricted networks

## AI development experience

_Add a short summary of how you used Code0, and name any other AI tools you used._

### Task 1: _name_
- **Asked:**
- **How it helped:**
- **What I verified:**
- **Outcome:**

### Task 2: _name_
- **Asked:**
- **How it helped:**
- **What I verified:**
- **Outcome:**

### Task 3: _name_
- **Asked:**
- **How it helped:**
- **What I verified:**
- **Outcome:**

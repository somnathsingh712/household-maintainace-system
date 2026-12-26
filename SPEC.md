# Household Maintenance Log Specification

## Stack and scope

- MongoDB, Express, React with Vite, Node.js, and JavaScript.
- No authentication.
- Stage 1 is complete.
- Keep the existing DNS setting in `server/src/index.js`.
- Never read `server/.env`.

## Data

### Task

- `title`: required.
- `category`: one of `Appliance`, `Plumbing`, `Electrical`, `Cleaning`, or `Other`.
- `intervalDays`: required integer of at least 1.
- `nextDueDate`: required.
- `notes`: optional.

### CompletionLog

- `taskId`: required.
- `dueDate`: required.
- `completedAt`.
- `cost`: 0 or more.
- Unique index on `taskId` and `dueDate`.

## API (later stages)

- `GET`, `POST /api/tasks`
- `GET`, `PATCH`, `DELETE /api/tasks/:id`
- `POST /api/tasks/:id/complete` with `{ dueDate, cost }`
- `GET /api/tasks/:id/history`
- `GET /api/stats` returning `{ total, overdue, upcoming, totalSpent }`
- `upcoming` means due within 7 days.

## Later-stage rules

- Completing uses a transaction. Return 409 unless `dueDate` matches `nextDueDate`; create the completion log, then set `nextDueDate` to completion date plus `intervalDays`.
- Deleting a task also deletes its completion logs.

## Errors

- Error responses use `{ error: { message, fields } }` with appropriate status codes.

## Stages

1. Stage 1 is complete.
2. Models, validation, and central error handling.
3. Task CRUD.
4. Completion, history, and stats.
5. React UI.
6. Jest and Supertest tests with an in-memory replica set.
7. README without inventing the user's AI experience.

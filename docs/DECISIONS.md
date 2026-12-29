# Design decisions

## Why two databases

**PostgreSQL** holds users, tasks, comments and sessions. They refer to each other, and the rules between them matter: a comment can't exist without its task, and an assignee must be a real person. Foreign keys enforce that, and one query can filter, sort and count across them.

**MongoDB** holds tracked events. They are only ever added, arrive in large numbers, and carry different properties per event name. A TTL index deletes them after 90 days (`EVENT_RETENTION_DAYS`). If event storage fails, tasks keep working.

Each event stores a copy of the user's name and role. That avoids a lookup across databases and keeps history correct when a role changes later.

### Indexes

| Index | Serves |
|---|---|
| `tasks (due_date, id)` | Default order of the task list |
| `tasks (status, due_date)`, `(assignee_id, due_date)`, `(priority)` | Filters |
| Trigram indexes on title and description | "Contains" search, which a normal index can't speed up |
| `comments (task_id, created_at)` | Comments on a task in order |
| `events (receivedAt)`, `(name, receivedAt)`, `(user.id, receivedAt)` | Event log and its filters |
| `events (eventId)` unique | Stores a repeated event only once |

## Sessions

- The access token is a JWT that is valid for 15 minutes. The refresh token is random, valid for 7 days, and stored only as a hash.
- Both are in `HttpOnly` cookies, so page scripts can't read them.
- Each refresh token works once. If an old one is used again, it may be stolen, so the whole session ends. Two tabs refreshing at the same moment are allowed for 10 seconds.
- The API loads the user on every request. A role change therefore applies immediately, at the cost of one primary-key lookup.
- The browser only talks to the Next.js address, which forwards `/api` to NestJS. Cookies stay first-party and no CORS setup is needed.
- `SameSite` cookies plus an `Origin` check protect against cross-site requests.

## Permissions

All rules are in `apps/api/src/tasks/task.policy.ts`. Task responses include `permissions`, so the interface shows only the actions a person may use without repeating the rules. The API checks them again on every change.

Everyone signed in can see every task, because the app is for a single team.

## Frontend

- Search, filters, sorting and page are kept in the address. Views can be shared, and the back button and login return to the same view.
- Pages load their data in the browser. Everything is behind a login, so server rendering would add work without helping search engines.
- An edit sends only the fields that changed, so two people editing different fields don't overwrite each other.

## Trade-offs

- **Editing the same field at once:** the last save wins. A version number on each task would detect this.
- **Page numbers instead of cursors:** they suit a table with a total, but become slow on very deep pages.
- **Rate limits are kept in memory:** running several API instances needs a shared store such as Redis.
- **No user management page:** roles are set by the seed or in the database.
- **No email verification or password reset:** both need a mail service.
- **Deleting is permanent:** there is a confirmation, but no restore.
- **No Content-Security-Policy on the web app yet:** it needs a nonce setup with Next.js.

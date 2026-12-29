# Tasklane

A task management web app with roles, comments and event tracking.

- **Frontend:** Next.js 16, React 19, TypeScript, Tailwind CSS, TanStack Query
- **Backend:** NestJS 11, TypeScript, Prisma, Mongoose
- **Databases:** PostgreSQL for users, tasks, comments and sessions; MongoDB for tracked events

## Run it

You need Node.js 20.19 or newer, PostgreSQL and MongoDB. Pick one way to run the databases:

| | Command |
|---|---|
| With Docker | `docker compose up -d --wait` |
| Without Docker | `npm run db:start` after `npm install`. This runs PostgreSQL from npm on port 5433. MongoDB must already be running on port 27017. |

Then:

```bash
npm install
npm run db:setup   # creates apps/api/.env, runs migrations, adds demo data
npm run dev
```

Open http://localhost:3000. The API runs on http://localhost:4000, with its documentation at http://localhost:4000/api/docs.

If your databases use other addresses, run `npm run setup:env`, edit `apps/api/.env`, and then run `npm run db:setup`.

### Demo accounts

Every account uses the password `Tasklane123!`.

| Email | Role | Can do |
|---|---|---|
| dewi@example.com | Admin | Everything, including event tracking |
| sari@example.com | Manager | Edit and delete every task |
| raka@example.com | Member | Edit own or assigned tasks, delete own tasks |
| bima@example.com | Member | Same as above |

New registrations are always members.

## Commands

| Command | What it does |
|---|---|
| `npm run dev` | Starts the API and the web app |
| `npm run build` | Builds both apps |
| `npm test` | Unit and component tests; no database needed |
| `npm run test:e2e` | API tests against real PostgreSQL and MongoDB test databases |
| `npm run test:browser` | Browser tests against the seeded app |
| `npm run lint` / `npm run typecheck` | Static checks |
| `npm run db:reset` | **Deletes all data** and adds the demo data again |
| `npm run db:stop` | Stops the PostgreSQL started by `npm run db:start` |

`test:e2e` uses separate databases named `tasklane_test` and creates them itself.

`test:browser` needs a browser. Run `npx playwright install chromium` once, or use an installed one by setting `PLAYWRIGHT_CHANNEL` to `chrome` or `msedge`.

## Project structure

```text
apps/api/
  prisma/          schema, SQL migrations, seed data
  src/auth/        sign-in, sessions, role guard
  src/tasks/       tasks; task.policy.ts holds every permission rule
  src/comments/    comments
  src/events/      event collection and review (MongoDB)
  test/            end-to-end tests
apps/web/
  src/app/         routes
  src/features/    auth, tasks, events
  src/components/  shared UI
  src/lib/         API client, event tracker
  e2e/             browser tests
docs/              design decisions, event tracking
```

## Documentation

- [Design decisions and trade-offs](docs/DECISIONS.md)
- [Event tracking and how to verify it](docs/EVENT_TRACKING.md)
- API reference: http://localhost:4000/api/docs while the API is running
- [Visual design rules](DESIGN.md)

## Production notes

- Set `NODE_ENV=production`, `COOKIE_SECURE=true`, a random `JWT_ACCESS_SECRET` and the real site address in `ALLOWED_ORIGINS`.
- Set `TRUST_PROXY` to match your proxies. Rate limits are counted per IP address and depend on it.
- `API_URL` tells the web app where the API is. It is read when the web app is **built**.
- Seeding is refused when `NODE_ENV=production`.

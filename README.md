# Fintech Microservices

A microservices ledger system built with NestJS, TypeORM, Postgres, and Redis. **Work in progress:** see Status below for what actually exists today.

## Status

Built:

- [x] Nx monorepo with five NestJS service shells (gateway, user, wallet, ledger, notification)
- [x] `GET /api/health` on every service
- [x] Docker Compose for Postgres and Redis, with one database per service created on first run
- [x] Shared library: TypeORM database module, bootstrap, response wrapper, health module
- [x] TypeORM entities, each owned by its service: User (user-service), Wallet (wallet-service), Transaction and LedgerEntry (ledger-service)
- [x] Per-service database migrations (`npm run migrate`)
- [x] User Service auth: `POST /api/auth/register` and `POST /api/auth/login` (both return `{ user, accessToken }`), `GET /api/auth/me` (argon2 password hashing, HS256 JWT)
- [x] Shared `JwtAuthModule` + `JwtAuthGuard` + `@CurrentUser()` that any service can use to protect routes
- [x] Wallet Service: `POST /api/wallets`, `GET /api/wallets/:id`, `GET /api/users/:userId/wallets` (JWT, owner only), `GET /api/internal/wallets/:id`
- [x] User Service: `GET /api/internal/users/:id`, called by Wallet Service to validate the user on wallet creation (timeout, 503 when User Service is down)

Not built yet:

- [ ] Ledger writes: deposit, withdraw, transfer, double-entry entries, balance query
- [ ] Concurrency control and idempotency on ledger writes
- [ ] Outbox and Redis pub/sub (Redis runs in Docker, but no service connects to it)
- [ ] Notification consumer
- [ ] API Gateway routing (the gateway only serves its health check)
- [ ] Tests

## Design goals

These describe the target design. Most of it is not implemented yet (see Status).

- Database-per-service microservices architecture
- Double-entry ledger accounting (balances derived from immutable ledger entries, never stored directly)
- Inter-service communication (REST for request/response, Redis pub/sub for events)
- NestJS monorepo managed with Nx

## Services

Responsibilities below are the planned ones. See Status for what each service does today.

| Service              | Port | Responsibility                                     |
| -------------------- | ---- | -------------------------------------------------- |
| API Gateway          | 3000 | Single entry point, routes requests to services    |
| User Service         | 3001 | User management and auth                           |
| Wallet Service       | 3002 | Multi-currency wallets, balance queries            |
| Ledger Service       | 3003 | Transaction processing, double-entry ledger writes |
| Notification Service | 3004 | Consumes events, sends notifications               |

## Tech Stack

- **Framework:** NestJS (Nx monorepo)
- **Database:** PostgreSQL with TypeORM, one database per service
- **Cache / Pub-Sub:** Redis
- **Language:** TypeScript
- **Node:** 20+

## Setup

### Prerequisites

- Node.js 20+
- Docker
- npm

### Install

```bash
git clone https://github.com/ahsanatta96/fintech-microservices.git
cd fintech-microservices
npm install
```

### Start infrastructure

```bash
docker compose up -d
```

This starts Postgres (`fintech-pg`) and Redis (`fintech-redis`) and creates the service databases on first run.

### Environment variables

`.env` is gitignored and is not in the repository. Create it from the example:

```bash
cp .env.example .env
```

The defaults match `docker-compose.yml`. Replace `JWT_SECRET` with a random value of at least 32 characters (`openssl rand -base64 48`); services refuse to start without one. Each service loads `.env` from the current working directory, so run the `nx` commands from the workspace root.

### Create the tables

```bash
npm run migrate
```

This builds each service and applies its pending migrations to its own database (user, wallet, ledger). Run it again after pulling new migrations.

## Database migrations

`synchronize` is off, so tables only change through migrations. Each service with a database has its own migrations in `apps/<service>/src/migrations`, tracked in a `typeorm_migrations` table in that service's database.

The commands run a small CLI (`libs/shared/src/lib/migration-cli.ts`) that webpack bundles into `dist/apps/<service>/migrate.js`. It is used instead of the TypeORM CLI, which needs `ts-node` to load TypeScript.

| Command | What it does |
| ------- | ------------ |
| `npm run migrate` | Apply pending migrations for every service |
| `npx nx run user-service:migrate` | Apply pending migrations for one service |
| `npx nx run user-service:migrate --args=show` | List migrations, `[X]` applied, `[ ]` pending |
| `npx nx run user-service:migrate --args=revert` | Undo the last applied migration |
| `npx nx run user-service:migrate --args="generate AddSomething"` | Diff entities against the database and write a new migration file |
| `npx nx run user-service:migrate --args=check` | Exit 1 if entities and database schema differ |

Workflow for a schema change:

1. Make sure your database is fully migrated (`npm run migrate`).
2. Change the entity.
3. Run `generate` with a PascalCase name. It writes `apps/<service>/src/migrations/<timestamp>-<Name>.ts` and updates the migrations `index.ts`.
4. Read the generated SQL, then `npm run migrate`.

## Running

Each service exposes a health check at `/api/health`. Note that services with a database (user, wallet, ledger) need Postgres running to start.

Start a single service:

```bash
npx nx serve user-service
```

Start all services in separate terminals:

```bash
npx nx serve api-gateway
npx nx serve user-service
npx nx serve wallet-service
npx nx serve ledger-service
npx nx serve notification-service
```

## Building

```bash
npx nx build user-service      # single service
npx nx build                   # all services
```

## Project Structure

```
fintech-microservices/
├── apps/
│   ├── api-gateway/
│   ├── user-service/
│   ├── wallet-service/
│   ├── ledger-service/
│   └── notification-service/
├── libs/
│   └── shared/                # infra only: DB module, bootstrap, response wrapper, health
├── docker/
│   └── init-databases.sql
├── docker-compose.yml
├── .env.example               # copy to .env (gitignored)
└── nx.json
```

## Architecture Notes

These are design decisions. Items marked *(planned)* are not implemented yet.

- **Database-per-service:** each service connects to its own database and owns its entities under `apps/<service>/src/app/entities`. No cross-service foreign keys, and no service imports another service's entity.
- **Double-entry ledger** *(planned)*: wallet balances will be derived from summing ledger entries, not stored on the wallet row
- **Sync vs async communication** *(planned)*: REST for request/response between services, Redis pub/sub for events (e.g. `transaction.completed` fanning out to Notification Service)
- **Money handling:** monetary columns are `NUMERIC(20, 8)`, never floating point. The `pg` driver returns them as strings, and entity fields are typed `string` so precision is never lost to JS `number`.

## Common Issues

**Postgres connection refused**

```bash
docker compose ps
docker compose up -d postgres
```

**Redis connection error**

```bash
docker compose ps
docker compose up -d redis
```

**Port already in use**

```bash
lsof -i :3001
kill -9 <PID>
```

## Author

Ahsan Atta
GitHub: [ahsanatta96](https://github.com/ahsanatta96) · Portfolio: [ahsanatta.com](https://ahsanatta.com)

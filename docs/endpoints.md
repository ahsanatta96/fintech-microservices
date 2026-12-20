# API Endpoints

Reference for Weeks 3–4: core CRUD and synchronous REST inter-service calls.

**Scope note:** Redis pub/sub, outbox pattern, and enforced idempotency are Weeks 5–6. Ledger write endpoints should accept an `Idempotency-Key` header now so enforcement can be added later without route changes.

All services use the global prefix `/api` (configured in each service's bootstrap).

---

## Conventions

| Item | Convention |
|------|------------|
| Auth | `Authorization: Bearer <jwt>` on protected routes |
| Idempotency | `Idempotency-Key: <uuid>` on ledger write endpoints (design now; enforce in Weeks 5–6) |
| Money | `NUMERIC(20, 8)` strings in JSON, never floats |
| Pagination | `?page=1&limit=20` where list endpoints support it |
| Errors | Consistent shape, e.g. `{ statusCode, message, error }` |

### Transaction types

`deposit`, `withdraw`, `transfer`

### Transaction statuses

`pending`, `completed`, `failed`

### Ledger entry directions

`debit`, `credit`

---

## Service map

| Service | Port | Base URL (local) |
|---------|------|------------------|
| API Gateway | 3000 | `http://localhost:3000/api` |
| User Service | 3001 | `http://localhost:3001/api` |
| Wallet Service | 3002 | `http://localhost:3002/api` |
| Ledger Service | 3003 | `http://localhost:3003/api` |
| Notification Service | 3004 | `http://localhost:3004/api` |

---

## API Gateway (3000)

Proxies external traffic. No domain database. Validates JWT on protected routes and forwards to downstream services.

### Health

| Method | Path | Auth | Downstream | Priority |
|--------|------|------|------------|----------|
| `GET` | `/health` | No | Local | Done |
| `GET` | `/health/services` | No | Aggregate downstream health | Optional |

### Auth (→ User Service)

| Method | Path | Auth | Priority |
|--------|------|------|----------|
| `POST` | `/auth/register` | No | Core |
| `POST` | `/auth/login` | No | Core |
| `GET` | `/auth/me` | JWT | Core |

### Users (→ User Service)

| Method | Path | Auth | Priority |
|--------|------|------|----------|
| `POST` | `/users` | JWT / Admin | Optional |
| `GET` | `/users` | JWT | Optional |
| `GET` | `/users/:id` | JWT | Core |
| `PATCH` | `/users/:id` | JWT | Core |
| `DELETE` | `/users/:id` | JWT / Admin | Optional |

### Wallets (→ Wallet Service)

| Method | Path | Auth | Priority |
|--------|------|------|----------|
| `POST` | `/wallets` | JWT | Core |
| `GET` | `/wallets` | JWT | Core |
| `GET` | `/wallets/:id` | JWT | Core |
| `GET` | `/users/:userId/wallets` | JWT | Core |
| `GET` | `/wallets/:id/balance` | JWT | Core |
| `GET` | `/users/:userId/balances` | JWT | Core |
| `PATCH` | `/wallets/:id` | JWT | Optional |
| `DELETE` | `/wallets/:id` | JWT | Optional |

### Transactions & ledger (→ Ledger Service)

| Method | Path | Auth | Priority |
|--------|------|------|----------|
| `POST` | `/transactions/deposit` | JWT | Core |
| `POST` | `/transactions/withdraw` | JWT | Core |
| `POST` | `/transactions/transfer` | JWT | Core |
| `GET` | `/transactions/:id` | JWT | Core |
| `GET` | `/transactions` | JWT | Core |
| `GET` | `/wallets/:walletId/transactions` | JWT | Optional |
| `GET` | `/wallets/:walletId/ledger-entries` | JWT | Core |

---

## User Service (3001)

Owns the `users` table. Provides basic JWT auth (register/login).

### Health

| Method | Path | Auth | Priority |
|--------|------|------|----------|
| `GET` | `/health` | No | Done |

### Auth

| Method | Path | Body | Response | Priority |
|--------|------|------|----------|----------|
| `POST` | `/auth/register` | `{ email, name, password }` | `{ user, accessToken }` | Core |
| `POST` | `/auth/login` | `{ email, password }` | `{ user, accessToken }` | Core |
| `GET` | `/auth/me` | — | `{ user }` | Core |
| `POST` | `/auth/logout` | — | `{ success }` | Optional |

### Users

| Method | Path | Body / Query | Priority |
|--------|------|--------------|----------|
| `POST` | `/users` | `{ email, name, password }` | Optional |
| `GET` | `/users` | `?page`, `?limit` | Optional |
| `GET` | `/users/:id` | — | Core |
| `PATCH` | `/users/:id` | `{ name?, email? }` | Core |
| `DELETE` | `/users/:id` | — | Optional |

### Internal (inter-service only — do not expose via gateway)

| Method | Path | Purpose | Priority |
|--------|------|---------|----------|
| `GET` | `/internal/users/:id` | Full user record for downstream validation | Core |
| `GET` | `/internal/users/:id/exists` | Lightweight existence check | Optional |

**Inter-service caller:** Wallet Service (validate `userId` on wallet creation).

---

## Wallet Service (3002)

Owns the `wallets` table. Does **not** store balances; balances are derived from ledger entries via Ledger Service.

### Health

| Method | Path | Auth | Priority |
|--------|------|------|----------|
| `GET` | `/health` | No | Done |

### Wallets

| Method | Path | Body / Query | Priority |
|--------|------|--------------|----------|
| `POST` | `/wallets` | `{ userId, currency }` | Core |
| `GET` | `/wallets/:id` | — | Core |
| `GET` | `/wallets` | `?userId`, `?currency`, `?page`, `?limit` | Core |
| `GET` | `/users/:userId/wallets` | — | Core |
| `PATCH` | `/wallets/:id` | `{ status? }` e.g. `active`, `closed` | Optional |
| `DELETE` | `/wallets/:id` | Soft-close wallet | Optional |

**Create flow:** validate `userId` via User Service `GET /internal/users/:id`.

### Balances (REST to Ledger Service in Weeks 3–4)

| Method | Path | Purpose | Priority |
|--------|------|---------|----------|
| `GET` | `/wallets/:id/balance` | Balance for one wallet | Core |
| `GET` | `/users/:userId/balances` | All wallet balances for a user | Core |

**Response example:**

```json
{
  "walletId": "uuid",
  "currency": "USD",
  "balance": "100.00000000"
}
```

### Internal (inter-service only)

| Method | Path | Purpose | Priority |
|--------|------|---------|----------|
| `GET` | `/internal/wallets/:id` | Wallet metadata for Ledger Service | Core |
| `GET` | `/internal/wallets/:id/exists` | Existence check | Optional |
| `GET` | `/internal/wallets/:id/currency` | Currency validation before ledger write | Optional |

**Inter-service callers:** Ledger Service (validate wallets before transfer/deposit/withdraw).

---

## Ledger Service (3003)

Owns `transactions` and `ledger_entries`. Source of truth for money movement and balances.

### Health

| Method | Path | Auth | Priority |
|--------|------|------|----------|
| `GET` | `/health` | No | Done |

### Money operations

| Method | Path | Headers | Body | Priority |
|--------|------|---------|------|----------|
| `POST` | `/transactions/deposit` | `Idempotency-Key` (optional now) | `{ walletId, amount, currency }` | Core |
| `POST` | `/transactions/withdraw` | `Idempotency-Key` (optional now) | `{ walletId, amount, currency }` | Core |
| `POST` | `/transactions/transfer` | `Idempotency-Key` (optional now) | `{ fromWalletId, toWalletId, amount, currency }` | Core |

**Write flow (Weeks 3–4):**

1. Validate wallets via Wallet Service (`GET /internal/wallets/:id`).
2. Validate currency matches wallet currency.
3. For withdraw/transfer: check sufficient balance.
4. Create `Transaction` record.
5. Write double-entry `LedgerEntry` rows (debit + credit).
6. Mark transaction `completed` (or `failed` on error).

**Transfer example — ledger entries:**

| walletId | direction | amount |
|----------|-----------|--------|
| source | `debit` | `50.00` |
| destination | `credit` | `50.00` |

### Transactions (read)

| Method | Path | Query | Priority |
|--------|------|-------|----------|
| `GET` | `/transactions/:id` | — | Core |
| `GET` | `/transactions` | `?walletId`, `?status`, `?type`, `?page`, `?limit` | Core |
| `GET` | `/wallets/:walletId/transactions` | `?page`, `?limit` | Optional |

### Ledger entries & balances

| Method | Path | Purpose | Priority |
|--------|------|---------|----------|
| `GET` | `/wallets/:walletId/balance` | `SUM(credit) - SUM(debit)` from ledger entries | Core |
| `GET` | `/wallets/:walletId/ledger-entries` | Immutable entry history | Core |
| `GET` | `/transactions/:id/ledger-entries` | Entries for one transaction | Optional |

**Balance response example:**

```json
{
  "walletId": "uuid",
  "currency": "USD",
  "balance": "150.00000000"
}
```

### Internal (inter-service only)

| Method | Path | Purpose | Priority |
|--------|------|---------|----------|
| `GET` | `/internal/wallets/:walletId/balance` | Balance fetch for Wallet Service | Core |
| `GET` | `/internal/wallets/:walletId/ledger-entries` | Internal history access | Optional |

---

## Notification Service (3004)

No database in current scope. Redis consumer and event-driven notifications are Weeks 5–6.

### Health

| Method | Path | Auth | Priority |
|--------|------|------|----------|
| `GET` | `/health` | No | Done |

### Weeks 3–4 (optional stubs)

| Method | Path | Body | Purpose | Priority |
|--------|------|------|---------|----------|
| `POST` | `/notifications/test` | `{ userId, message, type }` | Manual send for local dev | Optional |
| `GET` | `/notifications` | `?page`, `?limit` | List recent notifications (in-memory log) | Optional |

### Weeks 5–6 (not Week 3–4)

- Redis subscriber for events e.g. `transaction.completed`, `wallet.created`
- Persisted notification log (if a DB is added later)

---

## Inter-service REST flows (Weeks 3–4)

```
Client → API Gateway → User Service        (auth, users)
Client → API Gateway → Wallet Service      (wallets)
                         └→ User Service   (validate userId)
Client → API Gateway → Ledger Service      (transactions, ledger)
                         └→ Wallet Service (validate wallet, currency)
Client → API Gateway → Wallet Service      (balance query)
                         └→ Ledger Service (compute balance)
```

---

## Suggested implementation order

1. **User Service** — `POST /auth/register`, `POST /auth/login`, `GET /users/:id`, internal user endpoint
2. **Wallet Service** — `POST /wallets`, `GET /users/:userId/wallets` (calls User Service)
3. **Ledger Service** — `POST /transactions/deposit`, `GET /wallets/:walletId/balance`, `POST /transactions/transfer`
4. **Wallet Service** — balance endpoints (calls Ledger Service)
5. **API Gateway** — proxy routes + JWT middleware
6. **Notification Service** — health only (optional test endpoint)

---

## Endpoint count summary

| Service | Core (Weeks 3–4) | Optional |
|---------|------------------|----------|
| API Gateway | ~15 proxies + health | Aggregate health |
| User Service | ~7 | ~4 |
| Wallet Service | ~8 | ~4 |
| Ledger Service | ~10 | ~4 |
| Notification Service | 1 (health) | 2 |

Many gateway routes are proxies of the same downstream paths.

---

## Related docs

- [OVERVIEW.md](../OVERVIEW.md) — project scope and success criteria
- [README.md](../README.md) — setup and architecture notes

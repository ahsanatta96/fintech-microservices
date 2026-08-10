# Fintech Microservices

Event-driven microservices ledger system built with NestJS, TypeORM, Postgres, and Redis.

## Overview

- Database-per-service microservices architecture
- Double-entry ledger accounting (balances derived from immutable ledger entries, never stored directly)
- Inter-service communication (REST + Redis pub/sub)
- NestJS monorepo managed with Nx

## Services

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
git clone https://github.com/yourusername/fintech-microservices.git
cd fintech-microservices
npm install
```

### Start infrastructure

```bash
docker start pg
docker start fintech-redis
```

### Create databases (one-time)

```bash
docker exec -it pg psql -U postgres -c "CREATE DATABASE fintech_user_service;"
docker exec -it pg psql -U postgres -c "CREATE DATABASE fintech_wallet_service;"
docker exec -it pg psql -U postgres -c "CREATE DATABASE fintech_ledger_service;"
docker exec -it pg psql -U postgres -c "CREATE DATABASE fintech_notification_service;"
```

### Environment variables

A `.env` file is included at the workspace root with database and Redis connection settings. Update credentials there if your local setup differs.

## Running

Start a single service:

```bash
npx nx serve user-service
```

Start all services, each in its own terminal:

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
│   └── shared/
│       └── database/          # shared TypeORM entities and config
├── .env
└── nx.json
```

## Architecture Notes

- **Database-per-service:** each service owns its schema, no cross-service DB access
- **Double-entry ledger:** wallet balances are derived from summing ledger entries, not stored/updated directly, which avoids race conditions
- **Sync vs async communication:** REST for request-response between services, Redis pub/sub for event-driven flows (e.g. `transaction.completed` fanning out to Notification Service)
- **Money handling:** all monetary amounts use `NUMERIC(20, 8)`, never floating point

## Common Issues

**Postgres connection refused**

```bash
docker ps | grep pg
docker start pg
```

**Redis connection error**

```bash
docker ps | grep fintech-redis
docker start fintech-redis
```

**Port already in use**

```bash
lsof -i :3001
kill -9 <PID>
```

## Author

Ahsan Atta
GitHub: [ahsanatta96](https://github.com/ahsanatta96) · Portfolio: [ahsanatta.com](https://ahsanatta.com)

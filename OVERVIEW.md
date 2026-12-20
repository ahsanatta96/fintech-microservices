# Project Overview

## What this is

A fintech ledger system built as five separate NestJS services instead of one monolith. It handles users, multi-currency wallets, and transactions using a double-entry ledger, the same accounting pattern real financial systems use so that money is never lost or duplicated on a bug or a crash mid-request.

## Why this project

Most backend job postings at senior level ask for microservices and event-driven systems experience. A single monolith app doesn't prove that skill, no matter how well built. This project exists to build and demonstrate that specific experience, using a domain (fintech ledgers) that's already familiar from production work.

## Scope

**In scope:**

- Five services: API Gateway, User, Wallet, Ledger, Notification
- Database-per-service (each service owns its own Postgres database)
- REST for synchronous inter-service calls
- Redis pub/sub for asynchronous event flows
- Double-entry ledger accounting with idempotency handling
- Outbox pattern for reliable event publishing from the Ledger Service
- Basic integration tests proving correctness under concurrent requests

**Out of scope (deliberately):**

- Frontend/UI of any kind
- Real payment processing or third-party payment integrations
- Production-grade auth (OAuth providers, MFA), a basic JWT flow is enough
- Kubernetes/cloud deployment, Docker Compose for local orchestration is the ceiling
- Kafka, Redis pub/sub is the message broker for this project, not Kafka, to keep scope realistic

## End goal

A working, documented, testable microservices system that:

- Runs locally with a single set of documented steps
- Correctly handles concurrent balance updates without data loss
- Demonstrates event-driven communication between services
- Can be walked through in a technical interview as a real example of distributed systems thinking, not just a resume keyword

## Success criteria

The project is "done" when:

1. All five services run and communicate correctly (REST + Redis pub/sub)
2. A transfer between two wallets is atomic and can't result in a negative balance under concurrent requests (proven by a test, not just claimed)
3. The outbox pattern is implemented and demonstrably prevents the "event fired but DB write failed" problem
4. Idempotency keys prevent duplicate transaction processing on retried requests
5. README and setup docs are accurate enough that a stranger could clone the repo and run it without asking questions
6. At least one integration test suite exists and passes

## Timeframe

This is a weekend/evenings project, not a full-time build. Realistic pace:

- **Weeks 1–2:** Infrastructure and scaffolding (done)
- **Weeks 3–4:** Core CRUD endpoints across all services, basic REST inter-service calls
- **Weeks 5–6:** Redis pub/sub event flow, outbox pattern, idempotency
- **Week 7:** Integration tests, concurrency tests
- **Week 8:** Documentation cleanup, final polish, GitHub presentation

Total: roughly 8 weeks at a few hours per weekend/evening. This is a rough guide, not a deadline, the point is finishing with something real, not hitting a date.

<p align="center">
  <img src="assets/brand/logo-wordmark.svg" alt="Mendwell" height="72" />
</p>

<p align="center">
  <b>Repair shop management, tracked end to end.</b><br/>
  Customers follow their repair by QR code and approve quotations from their phone — staff get versioned quotes, an audited stock ledger and searchable service history.
</p>

<p align="center">
  <img alt="Status" src="https://img.shields.io/badge/status-in%20development-orange" />
  <img alt="TypeScript" src="https://img.shields.io/badge/TypeScript-strict-3178C6" />
  <img alt="Architecture" src="https://img.shields.io/badge/architecture-microservices-0a7ea4" />
  <a href="https://github.com/Mendwells/mendwells/actions/workflows/ci.yml"><img alt="CI" src="https://github.com/Mendwells/mendwells/actions/workflows/ci.yml/badge.svg?branch=main" /></a>
</p>

> 🚧 Work in progress — a team project built during a university break. The planning documents in [`docs/`](docs/) are complete; implementation follows the [roadmap](docs/06-roadmap.md).

## The problem

Small repair shops (auto garages, computer/phone repair) run on paper and personal chat apps. Customers keep calling for updates, price agreements are verbal, history is hard to look up, and parts stock drifts away from reality.

## Features

**For customers — no login needed**

- 📱 Scan the QR code on the repair slip to follow status in real time: `PENDING → DIAGNOSING → WAITING_APPROVAL → IN_PROGRESS → COMPLETED → DELIVERED`
- ✅ Review the quotation and damage photos on a phone, then **approve or reject** with one tap

**For staff and technicians**

- 🎫 Create repair tickets, assign technicians, and move work through a validated state machine
- 🧾 Quotation builder (parts + labour, VAT) with **versioning** — rejected quotes are kept, not overwritten
- 🔎 Service-history lookup by phone number, licence plate or serial number
- 📦 Parts inventory with an **append-only stock ledger**

## Architecture

Six small Hono services behind one gateway, one Postgres database per service, all in a single pnpm monorepo.

```mermaid
flowchart LR
  Web[Next.js web] --> GW[gateway :3001]
  GW --> ID[identity]
  GW --> CU[customer]
  GW --> RE[repair]
  GW --> IN[inventory]
  GW --> ME[media]
  RE --> CU
  RE --> IN
```

| Service     | Owns                                                     | Dev port |
| ----------- | -------------------------------------------------------- | -------- |
| `gateway`   | session check, routing, rate limit, response composition | 3001     |
| `identity`  | users, login, JWT                                        | 3101     |
| `customer`  | customers, devices                                       | 3102     |
| `repair`    | tickets, state machine, quotations, approval saga        | 3103     |
| `inventory` | parts, stock ledger, idempotent deductions               | 3104     |
| `media`     | photo attachments (optional)                             | 3105     |

Details: [Architecture](docs/02-architecture.md) · [Database](docs/03-database.md) · [API & saga](docs/04-api-design.md)

## Engineering highlights

- **Saga with idempotent steps:** approving a quotation spans two databases. `repair` marks the quote `APPROVING`, `inventory` deducts stock atomically under an idempotency key, and a reconciler finishes anything left half-done — double clicks, crashes and timeouts can't oversell or double-deduct ([ADR-0004](docs/adr/0004-stock-deduction.md))
- **Database per service:** no cross-service foreign keys; snapshots keep tickets and quotes readable when upstream data changes ([ADR-0010](docs/adr/0010-database-per-service.md))
- **Zero-trust between services:** the gateway verifies the session cookie and mints a 60-second internal JWT; `/internal/*` is never exposed ([ADR-0009](docs/adr/0009-microservices-boundaries.md))
- **End-to-end type safety:** Zod schemas, enums and the ticket state machine live in `packages/contracts` ([ADR-0002](docs/adr/0002-api-contract.md))
- **Money done right:** `numeric(12,2)`, integer-satang arithmetic, price snapshots on quotes ([ADR-0006](docs/adr/0006-money-handling.md))
- **Secure public access:** unguessable tokens instead of sequential ticket numbers ([ADR-0008](docs/adr/0008-public-access-token.md))
- **CI/CD on GitHub Actions:** a single `quality` job lints, builds, typechecks and tests each service against its own database; every service image is published to GHCR from `main`

## Tech stack

| Layer    | Technology                                                                    |
| -------- | ----------------------------------------------------------------------------- |
| Web      | Next.js (App Router), TypeScript, Tailwind CSS                                |
| Services | Hono, `@hono/zod-openapi` (OpenAPI 3.1 + Scalar docs per service), TypeScript |
| Data     | PostgreSQL 17 (one database per service), Drizzle ORM                         |
| Quality  | Vitest, Playwright, Biome                                                     |
| DevOps   | pnpm workspaces, Docker / Compose, GitHub Actions, GHCR                       |

## Getting started

**Prerequisites:** Node.js 22.18+ (24 recommended, see `.nvmrc`), [pnpm](https://pnpm.io) 10 (`corepack enable`), Docker.

```bash
git clone https://github.com/Mendwells/mendwells.git
cd mendwells
pnpm install

pnpm setup:env      # creates every .env from .env.example with generated secrets
pnpm db:up          # PostgreSQL in Docker (creates all service databases)
pnpm dev            # packages + all services + web (:3000)
```

For each service that has a `services/<name>/drizzle/` folder, also create its tables and demo data after `pnpm db:up`:

```bash
pnpm --filter @mendwell/<name> db:migrate
pnpm --filter @mendwell/<name> db:seed
```

Do not use `db:push` on these databases: the next `db:migrate` would fail. See [architecture §5.2](docs/02-architecture.md).

| Command                                    | What it does                                                                         |
| ------------------------------------------ | ------------------------------------------------------------------------------------ |
| `pnpm lint` / `pnpm format`                | Biome check / auto-fix                                                               |
| `pnpm typecheck`                           | `tsc --noEmit` in every package                                                      |
| `pnpm test`                                | Vitest in every service (needs Postgres, see [testing](docs/07-testing-strategy.md)) |
| `pnpm build`                               | Build contracts → service-kit → services → web                                       |
| `pnpm dev:services` / `pnpm dev:web`       | Run only the backend / only the web app                                              |
| `docker compose --profile full up --build` | Whole system in containers (only the gateway is published)                           |

Each service serves its own API docs at `/docs` (e.g. `http://localhost:3103/docs` for `repair`) when run with `pnpm dev`.

## Project structure

```text
apps/web               Next.js app (staff dashboard + public customer portal)
services/gateway       Entry point: session, routing, composition
services/identity      Users and authentication
services/customer      Customers and devices
services/repair        Tickets, quotations, approval saga
services/inventory     Parts and stock ledger
services/media         Photo attachments
packages/contracts     Zod schemas, enums, ticket state machine
packages/service-kit   Shared service skeleton (app factory, errors, internal auth, HTTP client)
docker/                Generic service Dockerfile, Postgres init
docs/                  Requirements, architecture, database, API, roadmap, ADRs
assets/brand           Logo and brand assets
.github/               CI/CD workflows, issue/PR templates, CODEOWNERS
```

## Documentation

|                                                                                                                 |                                       |
| --------------------------------------------------------------------------------------------------------------- | ------------------------------------- |
| [Overview](docs/00-overview.md) · [Requirements](docs/01-requirements.md)                                       | What and why                          |
| [Architecture](docs/02-architecture.md) · [Database](docs/03-database.md) · [API design](docs/04-api-design.md) | How it works                          |
| [Onboarding](docs/11-onboarding.md)                                                                             | Start here if you are new to the team |
| [Next tasks](docs/sprints/next-tasks.md)                                                                        | What each member does next            |
| [Team & ownership](docs/05-team-and-ownership.md) · [Roadmap](docs/06-roadmap.md)                               | Who and when                          |
| [Testing](docs/07-testing-strategy.md) · [CI/CD & Git workflow](docs/08-cicd-and-git-workflow.md)               | Quality                               |
| [AI-assisted workflow](docs/09-ai-workflow.md) · [ADRs](docs/adr/README.md)                                     | Process & decisions                   |

## Team

| Member            | GitHub                                 | Role                                                              |
| ----------------- | -------------------------------------- | ----------------------------------------------------------------- |
| Ananyod Chaichana | [@KumPong](https://github.com/KumPong) | Project manager · system analyst · QA · gateway, identity, repair |
| Bon               | [@qonnow](https://github.com/qonnow)   | Customer and inventory services                                   |
| North             | [@SaBo4K](https://github.com/SaBo4K)   | Media service, web shell, customer portal, printing               |

## Development process

Planning and documentation were produced with an AI-assisted workflow — one model plans, another executes, and **all application code is written and reviewed by the team** ([details](docs/09-ai-workflow.md)).

## License

To be decided by the team before the first public release.

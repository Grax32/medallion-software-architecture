# Signal trouble desk

An Angular / NestJS ticketing application in an npm workspace monorepo. PostgreSQL stores tickets, sessions, audit events, retry keys, and background jobs through MikroORM. A separate Node worker handles notifications, target escalation, automatic closure, and ClamAV scanning. Redis is unnecessary for this implementation.

## Run with Docker

Install Docker Engine with Compose, or enable Docker Desktop's WSL integration, then:

```bash
cp .env.example .env
docker compose up --build
```

Open **http://localhost:8080**. Compose migrates and seeds a new database before starting the API and frontend. API reference: **http://localhost:8080/docs**. ClamAV may take several minutes to download its signatures; attachments remain quarantined until it is ready.

The development accounts are `requester@demo.local`, `agent@demo.local`, `lead@demo.local`, and `admin@demo.local`. Their initial password is `DEMO_PASSWORD` in `.env` (default `local-development-only`). Seeding does not reset passwords or existing data. The administrator has configuration access without ticket access; the lead and agent belong to Service desk.

PostgreSQL, upload, and scanner-signature volumes persist across restarts. `docker compose down` stops the services without deleting their data. This Compose file is a local development configuration with loopback-only published ports and development credentials.

## Develop locally

Use Node 24 and npm. Start PostgreSQL and ClamAV through Docker, then run the application outside containers:

```bash
cp .env.example .env
npm ci
docker compose up -d postgres clamav
npm run db:migrate
npm run db:seed
npm run dev
```

Open **http://localhost:4200**. Angular proxies API requests to NestJS on port 3000. `npm run dev` starts Angular, the API, and the worker. `npm run worker` starts the worker separately. Local uploads live under `apps/api/.data/uploads`; containers share `/app/.data/uploads` through a private volume.

Without Docker, supply your own PostgreSQL connection through `DATABASE_URL`; the API runs without a scanner, but files remain unavailable. The integration suite below can start disposable PostgreSQL without a system installation.

## Workspace

| Location             | Responsibility                                                                                                                                          |
| -------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `apps/web`           | Standalone Angular application, responsive queues, ticket detail, reports, administration, notifications                                                |
| `apps/api`           | NestJS API, authentication, MikroORM entities and migrations, worker, integration boundaries                                                            |
| `packages/contracts` | Shared TypeScript response models and policy definitions                                                                                                |
| `scripts`            | Disposable PostgreSQL/API checks and real-browser workflow checks                                                                                       |
| `docs/m`             | [Maintained documentation views](docs/m/README.md): active Bronze sources, Silver application vision, Gold desired software and implementation progress |

Commands run from the repository root:

```bash
npm run build
npm run typecheck
npm test
npm run test:integration
npx playwright install chromium
npm run test:browser
npm run format:check
```

The browser suite uses the built Angular assets, so build first. Integration and browser checks each create an isolated PostgreSQL 18 cluster and temporary upload directory, run migrations, and remove their data afterward. They need permission to run local binaries and listen on loopback ports. The database helper expects an unprivileged OS user; CI runs on an Ubuntu runner. It does not create system users. Set `PLAYWRIGHT_BROWSERS_PATH` when using a custom browser download directory. Browser screenshots are saved in `.data/screenshots`.

## Authentication and provisioning

Demo passwords use salted scrypt hashes; sessions are random, server-side records with an eight-hour expiry, HTTP-only cookies, CSRF tokens, and origin checks. Login attempts are limited in memory for the single development API instance. Requester identity and audit actors always come from the session.

For organizational sign-in, configure `OIDC_ISSUER`, `OIDC_CLIENT_ID`, `OIDC_CLIENT_SECRET`, and `APP_ORIGIN`. Register **`${APP_ORIGIN}/api/v1/auth/callback`** with the provider. Authorization Code flow uses PKCE, one-time state, nonce checks, and signed ID-token verification. Accounts map to the provider's immutable `sub` claim; email alone never links accounts or grants roles. Sign-out revokes the local session; provider-wide logout is outside this release.

Bootstrap the first organizational administrator into an **empty** user table:

```bash
# Set BOOTSTRAP_SUBJECT, BOOTSTRAP_EMAIL, BOOTSTRAP_NAME in .env first.
npm run db:migrate
npm run db:bootstrap
```

Sign in and provision further accounts by their identity-provider subject in Administration, create teams and memberships, assign a team lead, and select an intake team. Ticket creation requires an intake team, active categories, and a current policy; the bootstrap creates the default policy and an Other category, which you can refine in Administration. Administrators cannot change their own roles. Grant another administrator before arranging changes to the bootstrap administrator's roles.

Production startup requires `NODE_ENV=production`, `DEMO_MODE=false`, configured OIDC, and an HTTPS `APP_ORIGIN`. Cookies become secure automatically. A real provider deployment, organizational role provisioning, TLS termination, backups, retention approval, workload validation, and pilot acceptance still need environment-specific setup. Do not expose the development Compose configuration as a production deployment.

## API behavior

The API lives at `/api/v1`; `/docs-json` serves its generated OpenAPI description and `/docs` displays it. `/api/health/live` checks the process; `/api/health/ready` checks PostgreSQL connectivity. Readiness does not imply scanner or worker readiness.

Ticket creation, comments, assignment, metadata changes, transitions, and uploads require `Idempotency-Key`. Mutations after creation also require `If-Match` with the current ticket version. Keys are scoped to actor and route, retained for at least 24 hours, and reject changed payloads. Database locks serialize competing updates. A stale edit returns `412`; the interface keeps the draft for refresh and retry.

Requesters see their own public content. Team membership controls staff access, and transfers remove source-team access. Internal notes, file listings/downloads, timelines, and reports enforce authorization on the backend. Mutation transactions also synchronize against configuration changes and refresh actor membership. Lists filter access before pagination and sort by priority, creation time, and ID. Cursor pagination is a live queue, not a frozen snapshot across requests; changing priorities can move tickets between pages.

Targets use elapsed time. Each work cycle snapshots policy, retains prior resolution history, and records target breaches separately. Reopening starts a new cycle. Notification delivery uses an outbox and database uniqueness keys. Jobs lock rows with skip-locked semantics, retry up to eight times with backoff, and remain inspectable if retries are exhausted. The worker checks targets once per minute and processes jobs approximately every second. Notifications can be delayed while the worker is unavailable without losing ticket updates.

## Deliberate implementation choices

- The monorepo uses npm workspaces rather than an additional task orchestrator.
- PostgreSQL supplies transactional jobs, locking, and notification deduplication; Redis adds no necessary capability yet.
- Private attachments use a shared filesystem volume. An object-store adapter is a future deployment option.
- Uploads use one bounded multipart request, immediately attach to the ticket's description/public area or its internal attachment area, and enqueue scanning. The gold plan's draft-upload/finalize protocol and per-comment attachment parenting are not implemented. Visibility is immutable; there is no public download path before a clean scan.
- Administration uses audited `POST /admin/commands` operations and `GET /admin`, rather than separate CRUD endpoints for every resource. Directory data is provided through `GET /directory`.
- Public comment and audit history share an append-only event table. Public projections omit internal audit details.
- Report timing percentiles use nearest rank. Team attribution uses the current team, including historical tickets, and is labeled in the interface.

These choices and the remaining gold launch gates are tracked in [implementation status](docs/m/gold/implementation-status.md).

## Operations

In Docker, inspect the API and worker with `docker compose logs api worker`; check scanner startup with `docker compose logs clamav`. Files stay pending during scanner failure. Failed jobs retain a safe error summary, attempt count, and next-attempt timestamp in `job`. After resolving the cause, an operator can reset an exhausted job's `attempts` and `available_at`; notification uniqueness keys make replay safe. Never mark an attachment clean manually to bypass scanning.

Back up PostgreSQL and the upload volume together so ticket attachment references remain restorable. The gold plan proposes daily encrypted backups, 30-day backup expiry, a 24-hour recovery point, and a four-hour recovery time; this repository does not provision or claim to have validated that backup service. Test restoration in an isolated environment before a pilot.

Release migrations are explicit (`npm run db:migrate` or the compiled database CLI), not automatic API startup behavior. Migrations are forward-only; keep application/schema compatibility for rollout and rollback. No destructive down migration or automatic database restore is provided. Ticket-content deletion is disabled pending retention policy; expired sessions, login flows, retry keys, and orphan files are cleaned by the worker. Job/audit retention and external alert delivery need operational configuration before broad rollout.

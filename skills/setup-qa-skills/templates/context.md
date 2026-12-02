# QA Repository Context

## 1. Environments & Safety Guardrails

Mandatory **Environment Safety Tier** per entry:
- `safe-to-mutate`: Isolated local/ephemeral/dedicated QA environment; seeding, state mutation, and destructive negative tests allowed.
- `shared-caution`: Shared staging/dev environment; read/non-destructive checks allowed, ask human confirmation before seeding, deleting, or altering shared state.
- `read-only`: Production or locked environment; inspection/read-only verification only, never execute write or state-mutating actions.

| Environment | Base URL / Entry Point | Environment Safety Tier | Notes / Allowed Operations |
|---|---|---|---|
| `local` | `<http://localhost:3000>` | `<safe-to-mutate>` | `<e.g., local docker compose stack>` |
| `staging` | `<https://staging.example.com>` | `<shared-caution>` | `<e.g., ask before running destructive flows>` |
| `production` | `<https://app.example.com>` | `<read-only>` | `<read-only smoke/log inspection only>` |

- **Default Target Environment:** `auto-safest` *(Options: `auto-safest` | `local` | `staging` | `production`; `auto-safest` picks the highest-precedence configured non-`<...>` target in order `safe-to-mutate` -> `shared-caution` -> `read-only` smoke.)*
- **Default Priority Focus:** `P0-first` *(Options: `P0-first` | `full`; `P0-first` prioritizes `P0` / `Tracer-Bullet Slice` paths first before `P1`–`P3` expansion.)*

## 2. Auth Roles & Credential Pointers

**No Raw Secrets Rule:** Record ONLY pointer names or locations (`ENV_VAR`, `.env.test` key, secret-manager/vault path). Never commit or paste passwords, API keys, bearer tokens, session cookies, or private keys here.

| Role | Scope / Permissions | Credential Pointer | Notes |
|---|---|---|---|
| `admin` | `<full workspace/tenant admin>` | `<ENV: QA_ADMIN_EMAIL / QA_ADMIN_TOKEN or .env.test>` | `<MFA disabled in local only>` |
| `member` | `<standard authenticated user>` | `<ENV: QA_MEMBER_EMAIL / QA_MEMBER_TOKEN or .env.test>` | `<tenant A test account>` |
| `unauthenticated` | `<public / anonymous access>` | `<none>` | `<used for Auth & Permission Leak checks>` |

## 3. Test Data, Seed & Non-Idempotent Side-Effect Constraints

- **Seed / Reset Command:** `<e.g., npm run db:seed:test or "none — create isolated fixtures per run">`
- **Fixture / State Constraints:** `<e.g., shared tenant IDs, rate-limit thresholds, required background workers>`
- **Non-Idempotent External Side Effects (Mock / Sandbox / Block):**
  - Payments / Billing: `<sandbox key / mock adapter / blocked>`
  - Email / SMS / Push Notifications: `<Mailpit / local sink / suppressed>`
  - Outbound Webhooks / Third-Party APIs: `<wiremock / test endpoint / blocked>`

## 4. System & Domain Pointers

- **Artifact language:** `<en | vi>` *(Language for written `Defect` reports and test case descriptions; schema keys and canonical enums remain in English.)*
- **API / Contract Specs (non-standard or external):** `<path/to/openapi.yaml | schema.graphql | none>`
- **Database Schema / Migrations (non-standard or external):** `<path/to/schema.sql or prisma/schema.prisma | none>`
- **Observability / Logs & Telemetry:** `<e.g., logs/app.log, OpenTelemetry / Sentry / Datadog query pointer | none>`

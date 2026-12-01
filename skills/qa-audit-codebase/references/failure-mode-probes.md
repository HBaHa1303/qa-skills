# Codebase Forensics Probes & Messy-Repo Heuristics

## Table of Contents

- [1. 4-Surface Search Cues (Stack-Agnostic)](#1-4-surface-search-cues-stack-agnostic)
- [2. Fallback Strategies for Messy or Undocumented Codebases](#2-fallback-strategies-for-messy-or-undocumented-codebases)
- [3. 10-Class Failure Mode Static Code Probes](#3-10-class-failure-mode-static-code-probes)
- [4. Supplemental Scalability, Telemetry & UI/Browser Probes](#4-supplemental-scalability-telemetry--uibrowser-probes)

---

## 1. 4-Surface Search Cues (Stack-Agnostic)

When folder names are misleading or architectural layers are mixed, start by grepping for concrete runtime boundaries rather than reading directories alphabetically.

### Surface 1 — Entry Points
- **HTTP / REST / RPC:** Route registrations (`app.get`, `router.post`, `@Get`, `@Post`, `@RequestMapping`, `urlpatterns`, `http.HandleFunc`, `routes.rb`), OpenAPI/Swagger controllers, GraphQL `Query`/`Mutation`/`Subscription` resolvers, gRPC/tRPC procedures.
- **UI Triggers:** Form `onSubmit`, button `onClick`, client API fetch wrappers, Next/Remix server actions.
- **Background & Async:** Cron schedules (`@Cron`, `cron.schedule`, crontab, Celery beat, Sidekiq/BullMQ workers), queue consumers (`subscribe`, `consume`, `@KafkaListener`), inbound webhook routes (`/webhooks/*`, signature verification handlers), CLI commands (`bin/`, `commander`, `cobra`, `click`).

### Surface 2 — Data & State Mutations
- **ORM & Query Builders:** `.save(`, `.update(`, `.create(`, `.upsert(`, `.destroy(`, `.delete(`, `.execute(`, `prisma.*.update`, `knex(`, `sqlalchemy`.
- **Raw SQL & Database Objects:** `INSERT INTO`, `UPDATE `, `DELETE FROM`, `ALTER TABLE`, SQL `CREATE TRIGGER`, `CREATE FUNCTION`, `CREATE PROCEDURE`, `CREATE VIEW`, `CHECK` / `UNIQUE` / `FOREIGN KEY` constraints in migrations.
- **Entity Lifecycle Fields:** Column or enum assignments to `status`, `state`, `stage`, `phase`, `step`, `is_active`, `deleted_at`, `archived_at`.
- **Caches, Queues & External Writes:** `redis.set`, `cache.del`, `invalidateQueries`, `emit(`, `publish(`, `enqueue(`, outbound `fetch`/`axios`/`requests` POST/PUT/PATCH/DELETE calls.

### Surface 3 — Auth, Tenant & Input Guards
- **Middleware & Decorators:** `authMiddleware`, `requireAuth`, `@UseGuards`, `@login_required`, `before_action`, global router mounts vs per-route overrides or `skipAuth`/`@Public` bypasses.
- **Inline Ownership & Role Checks:** `currentUser.id`, `req.user`, `tenantId`, `orgId`, `workspaceId`, `role ===`, `hasPermission(`. Check whether `WHERE` clauses filter by tenant/owner ID on single-record `GET`/`PATCH`/`DELETE` queries.
- **Input Parsing & Validation:** `zod`, `joi`, `yup`, `class-validator`, `pydantic`, `marshmallow`, manual `parseInt`/`Number`/`Boolean` coercions, regex validators, file upload size/MIME checks.

### Surface 4 — Error-Handling & Catch Surfaces
- **Catch & Recovery Blocks:** `try { ... } catch`, `.catch(`, `except `, `rescue `, `recover()`, `onError`, global exception filters.
- **Silent-Drop & Fallback Signals:** Empty `catch` blocks, `catch` blocks that only `console.log`/`logger.warn` and continue, `return null` / `return []` / `?? defaultValue` inside persistence or external integration wrappers, unawaited promises (`void asyncFn()`), fire-and-forget goroutines/tasks.
- **Transaction Boundaries:** `BEGIN`/`COMMIT`/`ROLLBACK`, `sequelize.transaction`, `prisma.$transaction`, `@Transactional`, `with db.atomic()`. Note multi-write handlers executing without a transaction wrapper.

---

## 2. Fallback Strategies for Messy or Undocumented Codebases

### Never Trust Folder Structure or Stale Tests
- Legacy modules often place business rules inside controllers, React components, SQL migrations, or shared utility helpers. Trace **execution paths from Entry Point → Mutation → Catch Surface** rather than assuming clean service boundaries.
- Treat existing unit/integration tests as **non-authoritative clues**: tests may assert mocked collaborators (`False-Confidence Test`) or reflect retired behavior. Cite production code and DB schemas as evidence, never test mocks.

### Tracing Dynamic Dispatch & String-Coupled Code
- When handlers use reflection, dynamic imports, event-bus string names, or raw table strings that break static symbol references:
  1. Supplement "find references" with literal string searches on route segments, event names, queue topics, and SQL table names.
  2. Trace backward from high-risk persistence sites (`UPDATE orders`, `INSERT INTO ledger`) to all callers.
  3. Any edge resolved only at runtime (DI container bindings, dynamic plugin registries, eval/reflection) MUST be tagged **`Opaque`** and logged under `Blind Spots & Verification Needs`.

### External & Out-of-Repo Rules
- Rules enforced in DB triggers/stored procedures outside app code, third-party SaaS dashboards (Stripe/Auth0 rules, Zapier webhooks), or runtime feature-flag services cannot be proven statically. Mark them **`Opaque`** with the exact verification action required (e.g., inspect live DB trigger DDL or staging feature-flag state).

---

## 3. 10-Class Failure Mode Static Code Probes

| Failure Mode Class | Static Code Signals to Hunt | Typical Evidence Tag | Downstream QA Verification Cue |
|---|---|---|---|
| `Spec Ambiguity` | Conflicting magic numbers across two handlers; UI label contradicting backend enum; dead or overlapping feature flags; docs/GLOSSARY mismatch | `Confirmed-in-Code` (contradiction) / `Inferred-from-Pattern` | Hand off to `qa-interrogate-spec` to lock canonical rule & `Test Oracle` |
| `Implicit Business Rule` | Hardcoded cutoffs/quotas/fees; silent default values; cron cleanup jobs; DB `CHECK`/`UNIQUE` constraints absent from docs | `Confirmed-in-Code` / `Opaque` (if external DB/flag) | Catalog as `RULE-*` with `file:line`; verify with domain owner or `qa-interrogate-spec` |
| `Boundary & Input Validation Defect` | Route accepting raw body without schema; inconsistent limits between UI and API; `>=` vs `>`; timezone-naive `Date` math; unchecked `parseInt`/`JSON.parse` | `Confirmed-in-Code` | Derive `Boundary` and `Negative` cases in `qa-plan-tests` / `qa-design-tests` |
| `Broken State Transition` | Direct `status = 'X'` writes across multiple files without checking prior state; missing terminal-state guard; multi-step write without transaction | `Confirmed-in-Code` / `Inferred-from-Pattern` | Reconstruct `STATE-*` matrix and test illegal transitions + mid-flow failure |
| `Cross-Module Side Effect` | Shared-table writes from unrelated modules; synchronous event emitters/hooks mutating state; missing cache invalidation after write | `Confirmed-in-Code` / `Opaque` (if async bus) | Map `Blast Radius` consumers; add `[Side-Effects]` `Test Oracle` checks |
| `Contract / Integration Drift` | Unversioned third-party HTTP clients; hardcoded field assumptions without schema validation; diverging DTO serializers across endpoints | `Inferred-from-Pattern` / `Opaque` (external API) | Add contract/schema assertions and mock malformed third-party responses |
| `Concurrency Defect` | Check-then-act (`SELECT` balance/stock then `UPDATE`) without row lock/atomic conditional update; webhook handler lacking idempotency key; unguarded cron overlap | `Confirmed-in-Code` | Design parallel-request / duplicate-delivery scenarios in `qa-plan-tests` |
| `Auth & Permission Leak` | Route missing auth middleware or marked public unexpectedly; query by `id` without `tenant_id`/`user_id` filter (IDOR); serializer returning internal/PII columns | `Confirmed-in-Code` | Add `Auth/Authz` cross-tenant and unauthenticated checks |
| `Migration & Compatibility Defect` | Code assuming non-null column without default/backfill; deprecated column still written in one branch; mixed-version enum switch missing fallback | `Confirmed-in-Code` / `Inferred-from-Pattern` | Verify against legacy/dirty fixture rows and deploy-skew scenarios |
| `Silent Failure` | Empty `catch {}`; catch returning HTTP 200 or fallback empty array; unawaited async persistence/webhook; swallowed worker failure without retry/DLQ | `Confirmed-in-Code` | Force dependency failure and verify explicit rejection / compensation / `[DB/State]` oracle |

---

## 4. Supplemental Scalability, Telemetry & UI/Browser Probes

When auditing legacy modules, record these risks under the closest canonical `Failure Mode` (`Implicit Business Rule`, `Concurrency Defect`, `Silent Failure`, or `Boundary & Input Validation Defect`):

- **Scalability & Lock Hotspots:** N+1 queries inside loops, unbounded batch/export queries loaded fully into memory, HTTP clients without timeouts, or long-running transactions holding row locks.
- **Telemetry & Audit Blindness:** Async workers or fallback branches lacking structured logs, metrics, or dead-letter queue visibility, or loggers printing raw auth headers/PII.
- **UI, Accessibility (a11y) & Browser State Coupling:** Frontend modules storing auth/workflow state solely in volatile client memory without URL/session recovery, missing submit-lock guards, or inaccessible non-semantic interactive controls lacking keyboard/ARIA support.

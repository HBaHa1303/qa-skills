# Stakeholder Questionnaire & Human Checklist Templates

## Table of Contents

- [1. Product / PM Decision Questionnaire](#1-product--pm-decision-questionnaire)
- [2. Engineering / Dev Verification Brief](#2-engineering--dev-verification-brief)
- [3. Infra / DBA Read-Only Evidence Request](#3-infra--dba-read-only-evidence-request)
- [4. Human-Only Environment & Credential Checklist](#4-human-only-environment--credential-checklist)

---

## 1. Product / PM Decision Questionnaire

Keep each item short and decision-ready (avoid exposing internal code jargon):

```markdown
### Need Product Confirmation — <Feature / Release>
Reply with numbers or "Accept all defaults except ...":

1. **[AMB-01 / P0]** <Plain-language behavior question>
   - *Blocks:* `<AC / Test Oracle / Release Gate>`
   - *Default if unchanged:* `➡️ <concrete default>`
```

---

## 2. Engineering / Dev Verification Brief

Include exact code coordinates (`file:line`) so a developer can answer in under 2 minutes:

```markdown
### Need Dev Verification — <Module / PR>
1. **[BLIND-01 / Unverified-in-Spec]** `<file:line>` — `<exact rule, state guard, or dynamic handler question>`
   - *Confirm:* `<Yes/No or exact expected behavior>`
```

---

## 3. Infra / DBA Read-Only Evidence Request

Specify exact non-mutating commands and remind the sender to redact tokens/PII:

```markdown
### Need Read-Only Runtime / DB Evidence — <Incident / Release>
- **Environment:** `<staging / production>` (`read-only` check)
- **Requested check:** `<EXPLAIN ANALYZE / filtered log query / feature-flag value>`
- **Redaction note:** Replace any `Authorization` header, token, or user PII with `<REDACTED>`.
```

---

## 4. Human-Only Environment & Credential Checklist

Use when tests or `Repro` loops wait on manual provisioning:

```markdown
### Human Environment Unblock Checklist (`docs/qa/context.md`)
- [ ] Provision isolated `<role>` test account on `<environment>` (`Environment Safety Tier`: `<tier>`)
- [ ] Populate `<ENV_VAR>` locally in `.env.test` (never paste literal values into chat or docs)
- [ ] Confirm non-idempotent side effects (`payments` / `email` / `webhooks`) are pointed at sandbox/sink
```

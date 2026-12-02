## Agent skills

### Task scope lock

Keep edits and suggestions strictly inside the explicit request or ticket boundary. Edit only files required by the task, leaving unrelated files, docs, and tests untouched. Report any unrequested finding only when backed by concrete observed evidence and clearing `docs/agents/scope-and-purity.md`, placed in at most 1–2 lines under `Out of scope / Deferred` for human decision.

### Scope & purity

Protect the 14-skill QA scope from dilution, framework scaffolding, ceremony bloat, and single-repo overfitting. Before proposing upgrades, reviewing/evaluating skills, auditing open maps, charting `/wayfinder` maps, or creating/triaging feature issues, read `docs/agents/scope-and-purity.md`.

### Issue tracker

Issues and specs are tracked as GitHub issues via the `gh` CLI (`HBaHa1303/qa-skills`). See `docs/agents/issue-tracker.md`.

### Triage labels

Canonical triage labels (`needs-triage`, `needs-info`, `ready-for-agent`, `ready-for-human`, `wontfix`). See `docs/agents/triage-labels.md`.

### Domain docs

Single-context layout (`GLOSSARY.md` and `docs/adr/` at the repo root). See `docs/agents/domain.md`.

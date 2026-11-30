---
id: BUG-002
title: "CSV export filename truncates cleanly at 64 chars without extension loss"
severity: S3-Major
priority: P2-Normal
qa_state: confirmed
failure_mode: Boundary & Input Validation Defect
module: "export-filename"
status: open
created_at: 2026-11-29
duplicate_of: null
pending_sync: null
---

> **QA Triage Metadata**
> - **Severity:** S3-Major
> - **Priority:** P2-Normal
> - **QA State:** confirmed
> - **Failure Mode:** Boundary & Input Validation Defect

## Summary
Invoice export filenames longer than 64 characters drop the trailing slug segment (no data corruption, cosmetic naming issue).

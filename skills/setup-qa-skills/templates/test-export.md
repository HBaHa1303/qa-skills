# Test Suite & Export Contract

## Storage & Defaults

- **Working Source of Truth (Markdown Suites):** `.qa/suites/` (e.g., `.qa/suites/<slug>.md`)
- **CSV Export Directory:** `.qa/exports/` (e.g., `.qa/exports/<slug>-testrail.csv`, `.qa/exports/<slug>-sheets.csv`)
- **Default CSV Preset:** `<TestRail Single-Row | TestRail Multi-Row | Google Sheets>`
- **TestRail Template Mode:** `<Single-Row (Text) | Multi-Row (Separate Steps)>`

## Canonical 10-Field Test Case Schema

All generated Markdown test suites use these 10 canonical fields per test case:

| Field | Format / Allowed Values |
|---|---|
| `id` | `TC-<AREA>-001` (zero-padded sequence per area) |
| `title` | Concise scenario title |
| `section` | Feature, module, or suite grouping |
| `priority` | `P0` \| `P1` \| `P2` \| `P3` |
| `type` | `Functional` \| `Boundary` \| `Negative` \| `State` \| `Auth/Authz` \| `Regression` \| `Smoke` |
| `preconditions` | Required state, role, seed data, and environment prerequisites |
| `steps` | Numbered deterministic actions (`1. ... 2. ...`) |
| `expected_result` | Multi-layer `Test Oracle` (UI/API response, persisted DB/event state, absence of unintended side effects) |
| `automation_candidate` | `Yes` \| `No` \| `Existing` |
| `requirement_ref` | Ticket ID, AC ID, spec section, or diff symbol |

## CSV Export Presets (RFC 4180)

### 1. TestRail Single-Row (`Text` template — default TestRail mode)

Columns:
`Title,Section,Template,Type,Priority,Preconditions,Steps,Expected Result,References`

- `Template`: `Test Case (Text)`
- `References`: mapped from `requirement_ref` (include `id` in title/prefix if tracking `TC-*` IDs in TestRail)

### 2. TestRail Multi-Row (`Separate Steps` toggle)

Columns:
`Title,Section,Template,Type,Priority,Preconditions,Steps (Step),Steps (Expected Result),References`

- `Template`: `Test Case (Steps)`
- Row 1 carries case metadata (`Title`, `Section`, `Template`, `Type`, `Priority`, `Preconditions`, `References`) + step 1; subsequent rows carry remaining `Steps (Step)` and `Steps (Expected Result)` entries for that case.

### 3. Google Sheets / Generic CSV

Columns:
`ID,Section,Title,Type,Priority,Requirement Ref,Preconditions,Steps,Expected Result,Automation Candidate,Status,Actual Result,Bug Link,Notes`

- Execution-tracking columns (`Status`, `Actual Result`, `Bug Link`, `Notes`) export blank for manual or semi-automated test runs.

## External Test-Management Push Hook (Optional, Disabled by Default)

- **Enabled:** `false`
- **Target System:** `<none | TestRail API | Qase | Xray | Zephyr | Custom MCP>`
- **Command / MCP Tool:** `<unconfigured — keep disabled until explicitly configured by the team>`
- **Confirmation Policy:** Always preview case count and target suite/project before pushing externally.

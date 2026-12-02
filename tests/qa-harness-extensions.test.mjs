import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(__dirname, '..');
const VALIDATOR_PATH = path.join(REPO_ROOT, 'scripts', 'validate-skills.mjs');

function readRepoFile(relPath) {
  return fs.readFileSync(path.join(REPO_ROOT, relPath), 'utf8');
}

test('new harness skills pass validate-skills.mjs --strict with 0 errors and 0 warnings', () => {
  const res = spawnSync(process.execPath, [VALIDATOR_PATH, '--strict'], {
    cwd: REPO_ROOT,
    encoding: 'utf8',
  });
  const output = res.stdout + res.stderr;
  assert.equal(res.status, 0, output);
  assert.match(output, /Validated 14 skill\(s\)\.\s*Errors:\s*0,\s*Warnings:\s*0/);

  for (const name of ['qa-ask', 'qa-execute-tests', 'qa-retro', 'qa-unblock']) {
    const lines = output.split(/\r?\n/).filter((line) => line.includes(`skills/${name}`));
    assert.deepEqual(lines, [], `Unexpected validator output for ${name}:\n${lines.join('\n')}`);
  }
});

test('qa-ask routes all 14 skills, enforces user-only mode, and includes phase-boundaries reference', () => {
  const skillMd = readRepoFile('skills/qa-ask/SKILL.md');
  const openaiYaml = readRepoFile('skills/qa-ask/agents/openai.yaml');
  const boundariesMd = readRepoFile('skills/qa-ask/references/phase-boundaries.md');

  assert.match(skillMd, /^disable-model-invocation:\s*true$/m);
  assert.match(openaiYaml, /allow_implicit_invocation:\s*false/);
  assert.match(boundariesMd, /^## Table of Contents$/m);

  for (const skill of [
    'setup-qa-skills',
    'qa-interrogate-spec',
    'qa-plan-tests',
    'qa-design-tests',
    'qa-execute-tests',
    'qa-audit-diff',
    'qa-audit-codebase',
    'qa-investigate-defect',
    'qa-triage-defect',
    'qa-unblock',
    'qa-audit-coverage',
    'qa-release-gate',
    'qa-retro',
  ]) {
    assert.ok(skillMd.includes(skill), `qa-ask must route to ${skill}`);
  }

  for (const option of ['Continue', 'Subagent', '/clear', '/handoff', '/compact']) {
    assert.ok(
      skillMd.includes(option) && boundariesMd.includes(option),
      `qa-ask and phase-boundaries.md must document "${option}"`
    );
  }
});

test('qa-execute-tests is model-invocable, protects production code, and enforces Environment Safety Tier', () => {
  const skillMd = readRepoFile('skills/qa-execute-tests/SKILL.md');
  const openaiYaml = readRepoFile('skills/qa-execute-tests/agents/openai.yaml');
  const protocolsMd = readRepoFile('skills/qa-execute-tests/references/execution-and-hardening-protocols.md');
  const templateMd = readRepoFile('skills/qa-execute-tests/templates/execution-report.md');

  assert.doesNotMatch(skillMd, /^disable-model-invocation:/m);
  assert.doesNotMatch(openaiYaml, /allow_implicit_invocation:\s*false/);
  assert.match(protocolsMd, /^## Table of Contents$/m);

  for (const token of [
    'Environment Safety Tier',
    'read-only',
    'shared-caution',
    'safe-to-mutate',
    'No Raw Secrets Rule',
    'Mocking Boundary Rule',
    'Test Oracle',
    'False-Confidence Test',
    'Red-before-Green',
    'Hardened-Verified',
    '.qa/reports/<slug>-execution.md',
  ]) {
    assert.ok(skillMd.includes(token), `qa-execute-tests SKILL.md must include "${token}"`);
  }

  assert.match(templateMd, /^skill:\s*qa-execute-tests$/m);
  assert.match(templateMd, /^stage:\s*execution$/m);
  assert.match(templateMd, /^## Handoff Summary$/m);
});

test('qa-retro and qa-unblock enforce user-only mode, safety rules, and core workflows', () => {
  const retroMd = readRepoFile('skills/qa-retro/SKILL.md');
  const retroYaml = readRepoFile('skills/qa-retro/agents/openai.yaml');
  const retroRef = readRepoFile('skills/qa-retro/references/retro-checklist.md');

  assert.match(retroMd, /^disable-model-invocation:\s*true$/m);
  assert.match(retroYaml, /allow_implicit_invocation:\s*false/);
  assert.match(retroRef, /^## Table of Contents$/m);
  for (const token of ['GLOSSARY.md', 'docs/qa/context.md', 'Preview-Before-Write', 'No Raw Secrets Rule']) {
    assert.ok(retroMd.includes(token), `qa-retro must cover "${token}"`);
  }

  const unblockMd = readRepoFile('skills/qa-unblock/SKILL.md');
  const unblockYaml = readRepoFile('skills/qa-unblock/agents/openai.yaml');
  const unblockRef = readRepoFile('skills/qa-unblock/references/questionnaire-templates.md');

  assert.match(unblockMd, /^disable-model-invocation:\s*true$/m);
  assert.match(unblockYaml, /allow_implicit_invocation:\s*false/);
  assert.match(unblockRef, /^## Table of Contents$/m);
  for (const token of ['AMB-*', 'BLIND-*', 'Inconclusive / Blocked', 'No Raw Secrets Rule']) {
    assert.ok(unblockMd.includes(token), `qa-unblock must cover "${token}"`);
  }
});

test('docs/qa-harness-contract.md and supplemental probes cover scalability, observability, and UI/a11y', () => {
  const contract = readRepoFile('docs/qa-harness-contract.md');
  assert.match(contract, /Performance, Resource & Query Scalability/);
  assert.match(contract, /Observability, Logging & Telemetry Oracles/);
  assert.match(contract, /UI, Accessibility \(a11y\) & Browser State/);

  for (const refPath of [
    'skills/qa-interrogate-spec/references/failure-mode-probes.md',
    'skills/qa-audit-diff/references/failure-mode-probes.md',
    'skills/qa-audit-codebase/references/failure-mode-probes.md',
    'skills/qa-design-tests/references/test-design-techniques.md',
  ]) {
    const content = readRepoFile(refPath);
    assert.match(content, /^## Table of Contents$/m, `${refPath} requires TOC`);
    assert.match(content, /a11y|Accessibility/i, `${refPath} must include UI/a11y probe`);
    assert.match(content, /timeout|N\+1|Scalability/i, `${refPath} must include scalability probe`);
    assert.match(content, /Observability|Telemetry|correlation/i, `${refPath} must include telemetry probe`);
  }
});

test('docs/qa-harness-contract.md defines Sections 4-7 and standardizes <REDACTED> / <REDACTED_PII>', () => {
  const contract = readRepoFile('docs/qa-harness-contract.md');

  assert.ok(!contract.includes('[REDACTED]'), 'docs/qa-harness-contract.md must not retain [REDACTED]');
  assert.ok(contract.includes('<REDACTED>'), 'docs/qa-harness-contract.md must define <REDACTED>');
  assert.ok(contract.includes('<REDACTED_PII>'), 'docs/qa-harness-contract.md must define <REDACTED_PII>');

  for (const heading of [
    '## 4. Invocation Split & Router Boundary',
    '## 5. Fact-First Auto-Evaluation & Environment Scope Contract',
    '## 6. Tracer-Bullet Vertical Slicing (`Tracer-Bullet Slice`)',
    '## 7. Bilingual Policy, `Mocking Boundary Rule` & Progressive Disclosure Standard',
  ]) {
    assert.ok(contract.includes(heading), `docs/qa-harness-contract.md must include "${heading}"`);
  }

  for (const token of [
    '6 Model-Invoked + 8 User-Only',
    'Default Target Environment',
    'auto-safest',
    'Default Priority Focus',
    'P0-first',
    'Tracer-Bullet Slice',
    'Mocking Boundary Rule',
    '(if present)',
  ]) {
    assert.ok(contract.includes(token), `docs/qa-harness-contract.md must include "${token}"`);
  }
});

function extractDescription(skillMd) {
  const match = /^description:\s*(.+)$/m.exec(skillMd);
  assert.ok(match, 'SKILL.md must have single-line description');
  return match[1].trim().replace(/^["']|["']$/g, '');
}

test('setup-qa-skills enforces user-only budget, auto-safest/P0-first defaults, pruned context, and single-line pointer', () => {
  const skillMd = readRepoFile('skills/setup-qa-skills/SKILL.md');
  const openaiYaml = readRepoFile('skills/setup-qa-skills/agents/openai.yaml');
  const contextTmpl = readRepoFile('skills/setup-qa-skills/templates/context.md');
  const pointerTmpl = readRepoFile('skills/setup-qa-skills/templates/qa-skills-pointer.md');

  assert.match(skillMd, /^disable-model-invocation:\s*true$/m);
  assert.match(openaiYaml, /allow_implicit_invocation:\s*false/);

  const desc = extractDescription(skillMd);
  const words = desc.split(/\s+/).filter(Boolean);
  assert.ok(words.length <= 18, `setup-qa-skills description words (${words.length}) must be <= 18`);
  assert.ok(desc.length <= 150, `setup-qa-skills description chars (${desc.length}) must be <= 150`);
  assert.doesNotMatch(desc, /\b(?:use when|triggers when)\b/i);

  assert.ok(!skillMd.includes('**Completion criterion:**'), 'setup-qa-skills SKILL.md must prune Completion criterion footers');
  assert.doesNotMatch(skillMd, /never duplicate/i, 'setup-qa-skills SKILL.md should use positive framing for single root file');
  assert.match(skillMd, /docs\/qa-harness-contract\.md.*\(if present\)/i);
  assert.ok(skillMd.includes('auto-safest'), 'setup-qa-skills SKILL.md must pre-fill auto-safest');
  assert.ok(skillMd.includes('P0-first'), 'setup-qa-skills SKILL.md must pre-fill P0-first');
  assert.match(skillMd, /1\.\s*\*\*Environments[^\n]*Default Target Environment/i);
  assert.match(skillMd, /Guided fill \(3 concise questions\)/i);
  assert.doesNotMatch(skillMd, /Option B[\s\S]*\n\s*4\./);

  for (const section of [
    '## 1. Environments & Safety Guardrails',
    '## 2. Auth Roles & Credential Pointers',
    '## 3. Test Data, Seed & Non-Idempotent Side-Effect Constraints',
    '## 4. System & Domain Pointers',
    '| Environment | Base URL / Entry Point | Environment Safety Tier | Notes / Allowed Operations |',
    'Default Target Environment',
    'auto-safest',
    'Default Priority Focus',
    'P0-first',
    'Artifact language',
  ]) {
    assert.ok(contextTmpl.includes(section), `templates/context.md must include "${section}"`);
  }

  for (const pruned of ['Domain Glossary', 'Architecture Decision Records', 'Test Runner / Existing Suites']) {
    assert.ok(!contextTmpl.includes(pruned), `templates/context.md must prune cheap repo lookup "${pruned}"`);
  }

  const pointerLines = pointerTmpl.trim().split(/\r?\n/);
  const qaAskLines = pointerLines.filter((line) => line.includes('qa-ask'));
  assert.equal(qaAskLines.length, 1, 'templates/qa-skills-pointer.md must have a single-line qa-ask pointer');
  assert.ok(!pointerTmpl.includes('|'), 'templates/qa-skills-pointer.md must not duplicate routing tables');
  assert.ok(!pointerTmpl.includes('domain/system docs'), 'templates/qa-skills-pointer.md must align with pruned context');
});

test('qa-ask enforces user-only budget, 8 user-only inventory, single-lane routing, positive framing, and Tier-2 Group 1 sync', () => {
  const skillMd = readRepoFile('skills/qa-ask/SKILL.md');
  const matrixMd = readRepoFile('evals/tier2-trigger-matrix.md');

  const desc = extractDescription(skillMd);
  const words = desc.split(/\s+/).filter(Boolean);
  assert.ok(words.length <= 18, `qa-ask description words (${words.length}) must be <= 18`);
  assert.ok(desc.length <= 150, `qa-ask description chars (${desc.length}) must be <= 150`);
  assert.doesNotMatch(desc, /\b(?:use when|triggers when)\b/i);

  assert.ok(!skillMd.includes('**Completion criterion:**'), 'qa-ask SKILL.md must prune Completion criterion footer');
  assert.doesNotMatch(skillMd, /never mid-phase/i, 'qa-ask SKILL.md L45 must use positive framing');
  assert.doesNotMatch(skillMd, /do not crowd/i, 'qa-ask SKILL.md L48 must use positive framing');
  assert.match(skillMd, /docs\/qa-harness-contract\.md.*\(if present\)/i);
  assert.match(skillMd, /route.*without executing QA work/i);

  for (const userOnlyTarget of [
    'setup-qa-skills',
    'qa-plan-tests',
    'qa-design-tests',
    'qa-triage-defect',
    'qa-unblock',
    'qa-release-gate',
    'qa-retro',
  ]) {
    const escaped = userOnlyTarget.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    assert.match(
      skillMd,
      new RegExp(`${escaped}[^\\n]*(?:\\*\\(user-only\\)\\*|\\(user-only:\\s*\\/${escaped}\\))`),
      `qa-ask must tag ${userOnlyTarget} as user-only`
    );
  }

  // Verify the introductory user-only list names all 8 user-only skills
  const userOnlyListLine = skillMd
    .split(/\r?\n/)
    .find((line) => line.includes('User-only skills ('));
  assert.ok(userOnlyListLine, 'qa-ask must list user-only skills');
  for (const name of [
    'setup-qa-skills',
    'qa-ask',
    'qa-plan-tests',
    'qa-design-tests',
    'qa-triage-defect',
    'qa-unblock',
    'qa-release-gate',
    'qa-retro',
  ]) {
    assert.ok(userOnlyListLine.includes(name), `qa-ask user-only inventory line must include ${name}`);
  }

  assert.match(matrixMd, /T2-G1-01[\s\S]{0,400}auto-safest/);
  assert.match(matrixMd, /T2-G1-01[\s\S]{0,400}P0-first/);
  assert.match(matrixMd, /T2-G1-08[\s\S]{0,500}without executing QA work/);
});

test('qa-triage-defect, qa-unblock, and qa-retro enforce #61 user-only budgets, SSOT pointers, redaction, and reference hygiene', () => {
  for (const name of ['qa-triage-defect', 'qa-unblock', 'qa-retro']) {
    const skillMd = readRepoFile(`skills/${name}/SKILL.md`);
    const openaiYaml = readRepoFile(`skills/${name}/agents/openai.yaml`);

    assert.match(skillMd, /^disable-model-invocation:\s*true$/m, `${name} must be user-only`);
    assert.match(openaiYaml, /allow_implicit_invocation:\s*false/, `${name} openai.yaml must disable implicit invocation`);

    const desc = extractDescription(skillMd);
    const words = desc.split(/\s+/).filter(Boolean);
    assert.ok(words.length <= 18, `${name} description words (${words.length}) must be <= 18`);
    assert.ok(desc.length <= 150, `${name} description chars (${desc.length}) must be <= 150`);
    assert.doesNotMatch(desc, /\b(?:use when|triggers when)\b/i);

    assert.ok(!skillMd.includes('**Completion criterion:**'), `${name} must prune Completion criterion footers`);
    assert.match(skillMd, /docs\/qa-harness-contract\.md.*\(if present\)/i);
  }

  // Standardized <REDACTED> / <REDACTED_PII> in qa-triage-defect and qa-unblock
  const triageMd = readRepoFile('skills/qa-triage-defect/SKILL.md');
  const triageAdapters = readRepoFile('skills/qa-triage-defect/references/tracker-adapters-and-templates.md');
  const triageSev = readRepoFile('skills/qa-triage-defect/references/severity-priority-and-states.md');
  const unblockMd = readRepoFile('skills/qa-unblock/SKILL.md');
  const unblockRef = readRepoFile('skills/qa-unblock/references/questionnaire-templates.md');

  for (const [label, content] of [
    ['qa-triage-defect/SKILL.md', triageMd],
    ['qa-triage-defect/references/tracker-adapters-and-templates.md', triageAdapters],
    ['qa-unblock/SKILL.md', unblockMd],
    ['qa-unblock/references/questionnaire-templates.md', unblockRef],
  ]) {
    assert.ok(!content.includes('[REDACTED]'), `${label} must not retain [REDACTED]`);
    assert.ok(!content.includes('[REDACTED_PII]'), `${label} must not retain [REDACTED_PII]`);
    assert.ok(content.includes('<REDACTED>'), `${label} must use <REDACTED>`);
  }
  assert.ok(triageAdapters.includes('<REDACTED_PII>'), 'tracker-adapters-and-templates.md must use <REDACTED_PII>');

  // Positive framing on qa-unblock recipient routing
  assert.doesNotMatch(unblockMd, /never dump one mixed technical wall/i);
  assert.match(unblockMd, /separating plain-language product questions for PM from `file:line` checks for Dev/i);

  // Condense pure GLOSSARY.md restatement from severity-priority-and-states.md while keeping triage rules
  assert.doesNotMatch(
    triageSev,
    /1\.\s*\*\*Spec Ambiguity\*\*:/,
    'severity-priority-and-states.md must not restate all 10 GLOSSARY.md Failure Mode definitions'
  );
  for (const token of [
    'S1-Blocker',
    'S4-Minor',
    'P0-Immediate',
    'P3-Low',
    'needs-repro',
    'confirmed',
    'ready-for-dev',
    'duplicate',
    'wontfix',
    'Verified-Fixed',
    'Reopen',
    'Blocked',
    'GLOSSARY.md',
  ]) {
    assert.ok(triageSev.includes(token), `severity-priority-and-states.md must retain "${token}"`);
  }
});

test('qa-execute-tests enforces #59 budget, Fact-First probe, Tier-Gated auto-scope, Mode A/B Tracer-Bullet Slice, and Tier-2 sync', () => {
  const skillMd = readRepoFile('skills/qa-execute-tests/SKILL.md');
  const templateMd = readRepoFile('skills/qa-execute-tests/templates/execution-report.md');
  const matrixMd = readRepoFile('evals/tier2-trigger-matrix.md');

  // Model-invoked description budget: <= 25 words, <= 195 chars, third-person leading verb
  const desc = extractDescription(skillMd);
  const words = desc.split(/\s+/).filter(Boolean);
  assert.ok(words.length <= 25, `qa-execute-tests description words (${words.length}) must be <= 25`);
  assert.ok(desc.length <= 195, `qa-execute-tests description chars (${desc.length}) must be <= 195`);
  assert.match(desc, /^[A-Z][a-z]+s\b/, 'qa-execute-tests description must begin with a third-person verb');

  // Hygiene, SSOT pointer, positive framing, and redaction standardization
  assert.ok(!skillMd.includes('**Completion criterion:**'), 'qa-execute-tests SKILL.md must prune Completion criterion footers');
  assert.ok(!skillMd.includes('[REDACTED]'), 'qa-execute-tests SKILL.md must use <REDACTED> instead of [REDACTED]');
  assert.ok(skillMd.includes('<REDACTED>'), 'qa-execute-tests SKILL.md must specify <REDACTED>');
  assert.doesNotMatch(skillMd, /never ship a tautological/i, 'qa-execute-tests SKILL.md should use positive Red-before-Green framing');
  assert.match(skillMd, /docs\/qa-harness-contract\.md.*\(if present\)/i);
  assert.ok(skillMd.split(/\r?\n/).length < 500, 'qa-execute-tests SKILL.md must stay under 500 lines');

  // Fact-First discovery, passive local-only probe, Tier-Gated auto-scope, and Batch fail-safe
  for (const token of [
    'Default Target Environment',
    'auto-safest',
    'Default Priority Focus',
    'P0-first',
    'Recommended Execution Focus',
    'Tracer-Bullet Slice',
    'HEAD',
    'GET',
    'TCP',
    'staging',
    'production',
    '/setup-qa-skills',
    'Blocked — requires explicit confirmation on shared-caution',
    'status: blocked',
    'QATEST_',
    '[Unobserved - black-box]',
    'Blocked — requires safe-to-mutate/sandbox env',
    'unless running a single pre-scoped suite command',
    '(user-only: /qa-triage-defect)',
    '(user-only: /qa-release-gate)',
  ]) {
    assert.ok(skillMd.includes(token), `qa-execute-tests SKILL.md must include "${token}"`);
  }
  assert.match(skillMd, /stop at 1 verified slice/i);
  assert.match(skillMd, /P0.*preflight probe/i);
  assert.match(skillMd, /read-after-write/i);
  assert.match(skillMd, /leave `staging` and `production` unprobed unless explicitly requested/i);

  // Template updates: Tracer-Bullet Slice in Handoff Summary + Section 1, <REDACTED>, user-only tags
  assert.ok(!templateMd.includes('[REDACTED]'), 'execution-report.md must use <REDACTED> instead of [REDACTED]');
  assert.ok(templateMd.includes('<REDACTED>'), 'execution-report.md must include <REDACTED>');
  assert.ok(templateMd.includes('(user-only: /qa-triage-defect)'), 'execution-report.md must tag /qa-triage-defect');
  assert.ok(templateMd.includes('(user-only: /qa-release-gate)'), 'execution-report.md must tag /qa-release-gate');
  assert.match(
    templateMd,
    /## Handoff Summary[\s\S]*\*\*Tracer-Bullet Slice:\*\*[^\n]*Verified \| Blocked \| N\/A \(Mode C\)/
  );
  assert.match(
    templateMd,
    /## 1\. Execution Summary & Environment Safety Tier[\s\S]*\*\*Tracer-Bullet Slice:\*\*[^\n]*Verified \| Blocked \| N\/A \(Mode C\)/
  );

  // Tier-2 trigger matrix sync strictly for T2-G2-17..18 and T2-G2-21
  assert.match(matrixMd, /T2-G2-17[\s\S]{0,600}auto-safest/);
  assert.match(matrixMd, /T2-G2-17[\s\S]{0,600}Tracer-Bullet Slice/);
  assert.match(matrixMd, /T2-G2-17[\s\S]{0,600}stops at 1 verified slice/i);
  assert.match(matrixMd, /T2-G2-18[\s\S]{0,600}preflight probe/i);
  assert.match(matrixMd, /T2-G2-18[\s\S]{0,600}unprobed/i);
  assert.match(matrixMd, /T2-G2-21[\s\S]{0,600}\/setup-qa-skills/);
  assert.match(matrixMd, /T2-G2-21[\s\S]{0,600}unprobed/i);
});

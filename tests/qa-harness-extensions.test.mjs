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

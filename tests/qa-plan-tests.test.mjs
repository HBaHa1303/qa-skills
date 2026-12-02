import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(__dirname, '..');
const SKILL_DIR = path.join(REPO_ROOT, 'skills', 'qa-plan-tests');
const VALIDATOR_PATH = path.join(REPO_ROOT, 'scripts', 'validate-skills.mjs');

const TEN_FAILURE_MODES = [
  'Spec Ambiguity',
  'Implicit Business Rule',
  'Boundary & Input Validation Defect',
  'Broken State Transition',
  'Cross-Module Side Effect',
  'Contract / Integration Drift',
  'Concurrency Defect',
  'Auth & Permission Leak',
  'Migration & Compatibility Defect',
  'Silent Failure',
];

function readSkillFile(relPath) {
  return fs.readFileSync(path.join(SKILL_DIR, relPath), 'utf8');
}

test('qa-plan-tests passes validate-skills --strict with 0 errors and 0 warnings', () => {
  assert.ok(fs.existsSync(SKILL_DIR), 'skills/qa-plan-tests directory must exist');
  const res = spawnSync(process.execPath, [VALIDATOR_PATH, '--strict'], {
    cwd: REPO_ROOT,
    encoding: 'utf8',
  });
  const output = res.stdout + res.stderr;
  assert.equal(res.status, 0, output);
  assert.match(output, /Errors:\s*0,\s*Warnings:\s*0/);

  const planSkillLines = output
    .split(/\r?\n/)
    .filter((line) => line.includes('skills/qa-plan-tests'));
  assert.deepEqual(
    planSkillLines,
    [],
    `Expected no warnings or errors for qa-plan-tests, got:\n${planSkillLines.join('\n')}`
  );
});

function extractDescription(skillMd) {
  const match = /^description:\s*(.+)$/m.exec(skillMd);
  assert.ok(match, 'SKILL.md must have single-line description');
  return match[1].trim().replace(/^["']|["']$/g, '');
}

test('qa-plan-tests is user-only and within description, line, and word budgets', () => {
  const skillMd = readSkillFile('SKILL.md');
  const openaiYaml = readSkillFile(path.join('agents', 'openai.yaml'));

  assert.match(skillMd, /^disable-model-invocation:\s*true$/m);
  assert.match(openaiYaml, /allow_implicit_invocation:\s*false/);
  assert.match(openaiYaml, /display_name:/);
  assert.match(openaiYaml, /short_description:/);

  const desc = extractDescription(skillMd);
  const words = desc.split(/\s+/).filter(Boolean);
  assert.ok(words.length <= 18, `qa-plan-tests description words (${words.length}) must be <= 18`);
  assert.ok(desc.length <= 150, `qa-plan-tests description chars (${desc.length}) must be <= 150`);
  assert.doesNotMatch(desc, /\b(?:use when|triggers when)\b/i);

  assert.ok(
    !skillMd.includes('**Completion criterion:**'),
    'qa-plan-tests SKILL.md must prune Completion criterion footers'
  );
  assert.match(skillMd, /docs\/qa-harness-contract\.md.*\(if present\)/i);

  const lines = skillMd.split(/\r?\n/).length;
  assert.ok(lines < 500, `SKILL.md must be < 500 lines (got ${lines})`);
  const body = skillMd.replace(/^---[\s\S]*?---\s*/, '');
  const bodyWords = body.trim().split(/\s+/).filter(Boolean).length;
  assert.ok(bodyWords <= 2000, `SKILL.md body should be <= 2,000 words (got ${bodyWords})`);
});

test('qa-plan-tests enforces risk-based layer allocation, black-box split, safety tiers, and mocking boundary', () => {
  const skillMd = readSkillFile('SKILL.md');
  const matrix = readSkillFile(path.join('references', 'layer-allocation-matrix.md'));

  for (const fm of TEN_FAILURE_MODES) {
    assert.ok(matrix.includes(fm), `Matrix must cover Failure Mode "${fm}"`);
  }

  for (const layer of ['Unit', 'Integration', 'API/Contract', 'E2E/UI', 'Manual Exploratory']) {
    assert.ok(skillMd.includes(layer) && matrix.includes(layer), `Must include layer "${layer}"`);
  }

  assert.match(skillMd, /1 Primary Layer/i);
  assert.match(skillMd, /Secondary Layer/i);
  assert.match(skillMd, /Black-box/i);
  assert.match(skillMd, /QA-Executable/i);
  assert.match(skillMd, /Dev-Handoff/i);

  for (const tier of ['safe-to-mutate', 'shared-caution', 'read-only']) {
    assert.ok(skillMd.includes(tier) && matrix.includes(tier), `Must include tier "${tier}"`);
  }
  assert.match(skillMd, /default.*shared-caution/i);
  assert.match(skillMd, /\/setup-qa-skills/);
  assert.match(skillMd, /auto-safest/);
  assert.match(skillMd, /P0-first/);
  assert.match(skillMd, /➡️/);
  assert.match(skillMd, /No Raw Secrets Rule/);
  assert.match(skillMd, /Mocking Boundary Rule/);
  assert.match(skillMd, /Needs Clarification \(Spec Ambiguity\)/);
  assert.match(skillMd, /Recommended Execution Focus/);
  assert.match(skillMd, /Tracer-Bullet Slice/);
  assert.match(skillMd, /\[Tracer-Bullet\]/);
  assert.match(skillMd, /\[UI\/API\]\s*->\s*\[DB\/State\]\s*->\s*\[Side-Effects\]/);
  assert.match(skillMd, /(?:\(user-only:\s*\/qa-design-tests\)|qa-design-tests[^\n]*\*\(user-only\)\*)/);
});

test('qa-plan-tests defines 6-section report template, canonical checkpoint summary, selective 7-field charters, and Design Action handoff', () => {
  const skillMd = readSkillFile('SKILL.md');
  const template = readSkillFile(path.join('templates', 'test-plan-report.md'));

  assert.match(template, /^---\r?\nskill:\s*qa-plan-tests\r?\nstage:\s*plan\r?\n/m);
  assert.match(template, /^status:\s*<complete\s*\|\s*partial\s*\|\s*blocked>$/m);
  assert.match(template, /^confidence:\s*<high\s*\|\s*medium\s*\|\s*low>$/m);
  assert.match(template, /^## Handoff Summary$/m);

  const handoffMatch = template.match(/## Handoff Summary([\s\S]*?)^## 1\./m);
  assert.ok(handoffMatch, 'Template must place ## Handoff Summary before Section 1');
  assert.match(handoffMatch[1], /Recommended Execution Focus/);
  assert.match(handoffMatch[1], /Tracer-Bullet Slice/);
  const handoffLines = handoffMatch[1].trim().split(/\r?\n/).length;
  assert.ok(handoffLines <= 25, `Handoff Summary template must be <= 25 lines (got ${handoffLines})`);
  assert.match(template, /\[Tracer-Bullet\]/);

  for (const heading of [
    '## 1. Scope & Inputs Summary',
    '## 2. Environment Safety & Data/Mocking Plan',
    '## 3. Risk-Based Test Strategy & Layer Matrix',
    '## 4. Exploratory Testing Charters',
    '## 5. Exit / Readiness Notes & Open Risks',
    '## 6. Handoff Block for qa-design-tests',
  ]) {
    assert.ok(template.includes(heading), `Template missing section "${heading}"`);
  }

  for (const field of [
    'Charter ID',
    'Target & Failure Modes',
    'Environment & Role',
    'Timebox',
    'Mission',
    'Heuristics / Probes',
    'Oracle Signals & Debrief Prompt',
  ]) {
    assert.ok(template.includes(field), `Charter template missing field "${field}"`);
  }

  for (const action of [
    'Scripted TC',
    'Automated-Only (Dev)',
    'Exploratory Charter',
    'Out of Scope / Blocked',
  ]) {
    assert.ok(
      skillMd.includes(action) && template.includes(action),
      `Must include Design Action "${action}"`
    );
  }
});

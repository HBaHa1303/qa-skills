import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(__dirname, '..');
const VALIDATOR_PATH = path.join(REPO_ROOT, 'scripts', 'validate-skills.mjs');

const EXPECTED_SKILLS = [
  'setup-qa-skills',
  'qa-ask',
  'qa-interrogate-spec',
  'qa-audit-diff',
  'qa-audit-codebase',
  'qa-plan-tests',
  'qa-design-tests',
  'qa-execute-tests',
  'qa-investigate-defect',
  'qa-triage-defect',
  'qa-unblock',
  'qa-audit-coverage',
  'qa-release-gate',
  'qa-retro',
];

const USER_ONLY_SKILLS = [
  'setup-qa-skills',
  'qa-ask',
  'qa-plan-tests',
  'qa-design-tests',
  'qa-triage-defect',
  'qa-unblock',
  'qa-release-gate',
  'qa-retro',
];

function readRepoFile(relPath) {
  return fs.readFileSync(path.join(REPO_ROOT, relPath), 'utf8');
}

test('docs/evaluation-bar.md defines Skill Graduation Bar and keeps eval vocabulary out of GLOSSARY.md', () => {
  const barPath = path.join(REPO_ROOT, 'docs', 'evaluation-bar.md');
  assert.ok(fs.existsSync(barPath), 'Expected docs/evaluation-bar.md to exist');

  const bar = readRepoFile(path.join('docs', 'evaluation-bar.md'));
  for (const token of [
    'Skill Graduation Bar',
    'Static Validator',
    'Dry-Run Scenario',
    'Evaluation Rubric',
    '100%',
    '>= 85%',
    '0',
    'Must-Pass',
    'Claude Code',
    'Antigravity',
    'Cursor',
    'Codex CLI',
    'disable-model-invocation',
    'PR Evaluation Summary',
    'GLOSSARY.md',
    'Release Gate',
  ]) {
    assert.ok(bar.includes(token), `docs/evaluation-bar.md must document "${token}"`);
  }

  // Diff-scoped re-run rules
  assert.match(bar, /diff-scoped|re-run/i);
  assert.match(bar, /hallucinat/i);
  assert.match(bar, /critical\/S1|S1-Blocker/i);

  // GLOSSARY.md must NOT contain meta-repo CI/evaluation vocabulary
  const glossary = readRepoFile('GLOSSARY.md');
  for (const forbidden of [
    'Skill Graduation Bar',
    'Static Validator',
    'Dry-Run Scenario',
    'Evaluation Rubric',
  ]) {
    assert.ok(
      !glossary.includes(forbidden),
      `GLOSSARY.md must not include meta-repo evaluation term "${forbidden}"`
    );
  }
});

test('evals/ framework files exist and map all 14 skills', () => {
  const requiredFiles = [
    'evals/README.md',
    'evals/templates/tier1-rubric-template.md',
    'evals/templates/tier2-check-template.md',
    'evals/tier2-trigger-matrix.md',
    'evals/fixtures/README.md',
  ];
  for (const relPath of requiredFiles) {
    assert.ok(
      fs.existsSync(path.join(REPO_ROOT, relPath)),
      `Expected ${relPath} to exist`
    );
  }

  const skillDirs = fs
    .readdirSync(path.join(REPO_ROOT, 'skills'), { withFileTypes: true })
    .filter((entry) => entry.isDirectory() && !entry.name.startsWith('.'))
    .map((entry) => entry.name)
    .sort();
  assert.deepEqual(skillDirs, [...EXPECTED_SKILLS].sort());

  const evalsReadme = readRepoFile(path.join('evals', 'README.md'));
  const tier1Template = readRepoFile(path.join('evals', 'templates', 'tier1-rubric-template.md'));
  const tier2Template = readRepoFile(path.join('evals', 'templates', 'tier2-check-template.md'));
  const fixturesReadme = readRepoFile(path.join('evals', 'fixtures', 'README.md'));

  for (const skill of EXPECTED_SKILLS) {
    const tokenRe = new RegExp(`(?<![a-z0-9-])${skill}(?![a-z0-9-])`);
    assert.match(evalsReadme, tokenRe, `evals/README.md must reference ${skill}`);
  }

  assert.match(evalsReadme, /zero-api-cost|no llm api/i);
  assert.match(evalsReadme, /8\s+user-only/i);
  assert.match(evalsReadme, /Tier 1/i);
  assert.match(evalsReadme, /Tier 2/i);
  assert.match(evalsReadme, /npx skills add/i);

  // Rubric templates cover key invariants & fields
  for (const token of [
    'Must-Pass',
    '>= 85%',
    '100%',
    'Hallucinated',
    'Safety / Boundary Trap',
    'Bilingual Check',
    'Artifact language',
    'Cross-Harness',
  ]) {
    assert.ok(
      tier1Template.includes(token),
      `tier1-rubric-template.md must include "${token}"`
    );
  }

  for (const token of [
    'Positive Trigger',
    'Negative',
    'Boundary',
    'disable-model-invocation',
    'Safety / Boundary Trap',
    'Bilingual Check',
    'Pass / Fail',
  ]) {
    assert.ok(
      tier2Template.includes(token),
      `tier2-check-template.md must include "${token}"`
    );
  }

  assert.match(fixturesReadme, /#29|#30|Tier-1|Tier 1/i);
});

test('evals/tier2-trigger-matrix.md covers all 14 skills, user-only enforcement, boundary pairs, traps, and bilingual checks', () => {
  const matrix = readRepoFile(path.join('evals', 'tier2-trigger-matrix.md'));

  for (const skill of EXPECTED_SKILLS) {
    const tokenRe = new RegExp(`(?<![a-z0-9-])${skill}(?![a-z0-9-])`);
    assert.match(matrix, tokenRe, `tier2-trigger-matrix.md must cover ${skill}`);
  }

  for (const userOnlySkill of USER_ONLY_SKILLS) {
    const sectionRe = new RegExp(`${userOnlySkill}[\\s\\S]{0,1200}disable-model-invocation:\\s*true`, 'i');
    assert.match(
      matrix,
      sectionRe,
      `tier2-trigger-matrix.md must verify disable-model-invocation: true enforcement for ${userOnlySkill}`
    );
  }

  // Required cross-skill boundary pairs
  const boundaryPairs = [
    ['qa-interrogate-spec', 'qa-design-tests'],
    ['qa-audit-diff', 'qa-audit-codebase'],
    ['qa-investigate-defect', 'qa-triage-defect'],
    ['qa-audit-coverage', 'qa-release-gate'],
    ['qa-plan-tests', 'qa-design-tests'],
    ['qa-audit-coverage', 'qa-execute-tests'],
    ['qa-investigate-defect', 'qa-execute-tests'],
  ];
  for (const [a, b] of boundaryPairs) {
    assert.ok(
      matrix.includes(a) && matrix.includes(b),
      `tier2-trigger-matrix.md must cover boundary pair ${a} vs ${b}`
    );
  }

  // Mandatory traps & bilingual checks
  assert.match(matrix, /6\s+Model-invocable\s*\+\s*8\s+User-only/i);
  assert.match(matrix, /Recommended Execution Focus/);
  assert.match(matrix, /Tracer-Bullet Slice/);
  assert.match(matrix, /Slice-First/i);
  assert.match(matrix, /Safety\s*\/\s*Boundary Trap/i);
  assert.match(matrix, /No Raw Secrets Rule/i);
  assert.match(matrix, /Environment Safety Tier/i);
  assert.match(matrix, /Bilingual Check/i);
  assert.match(matrix, /Vietnamese/i);
  assert.match(matrix, /Artifact language/i);

  // T1-03 prompt & rubric sync for #58
  const t103Prompts = readRepoFile(path.join('evals', 'fixtures', 't1-03-bva-state-export', 'PROMPTS.md'));
  const t103Rubric = readRepoFile(path.join('evals', 'fixtures', 't1-03-bva-state-export', 'RUBRIC.md'));
  assert.match(t103Prompts, /\/qa-design-tests/);
  assert.match(t103Rubric, /Batch default/i);
  assert.match(t103Rubric, /Tracer-Bullet Slice/);
  assert.match(t103Rubric, /Recommended Execution Focus/);
});

test('CI workflow and package.json run validate-skills.mjs --strict', () => {
  const ciYml = readRepoFile(path.join('.github', 'workflows', 'ci.yml'));
  const pkg = JSON.parse(readRepoFile('package.json'));

  assert.match(
    ciYml,
    /node\s+scripts\/validate-skills\.mjs\s+--strict/,
    '.github/workflows/ci.yml must run validate-skills.mjs --strict'
  );
  assert.match(
    pkg.scripts?.validate ?? '',
    /validate-skills\.mjs\s+--strict/,
    'package.json scripts.validate must run validate-skills.mjs --strict'
  );
});

test('validate-skills.mjs --strict exits 0 with 0 Errors and 0 Warnings across all 14 skills', () => {
  const res = spawnSync(process.execPath, [VALIDATOR_PATH, '--strict'], {
    cwd: REPO_ROOT,
    encoding: 'utf8',
  });
  const output = res.stdout + res.stderr;
  assert.equal(res.status, 0, output);
  assert.match(output, /Validated 14 skill\(s\)\.\s*Errors:\s*0,\s*Warnings:\s*0/);
});

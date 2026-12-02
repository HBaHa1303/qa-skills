import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(__dirname, '..');
const SKILL_DIR = path.join(REPO_ROOT, 'skills', 'qa-design-tests');
const VALIDATOR_PATH = path.join(REPO_ROOT, 'scripts', 'validate-skills.mjs');

function readSkillFile(relPath) {
  return fs.readFileSync(path.join(SKILL_DIR, relPath), 'utf8');
}

test('qa-design-tests passes validate-skills --strict with 0 errors and 0 warnings', () => {
  assert.ok(fs.existsSync(SKILL_DIR), 'skills/qa-design-tests directory must exist');
  const res = spawnSync(process.execPath, [VALIDATOR_PATH, '--strict'], {
    cwd: REPO_ROOT,
    encoding: 'utf8',
  });
  const output = res.stdout + res.stderr;
  assert.equal(res.status, 0, output);
  assert.match(output, /Errors:\s*0,\s*Warnings:\s*0/);

  const skillLines = output
    .split(/\r?\n/)
    .filter((line) => line.includes('skills/qa-design-tests'));
  assert.deepEqual(
    skillLines,
    [],
    `Expected no warnings or errors for qa-design-tests, got:\n${skillLines.join('\n')}`
  );
});

function extractDescription(skillMd) {
  const match = /^description:\s*(.+)$/m.exec(skillMd);
  assert.ok(match, 'SKILL.md must have single-line description');
  return match[1].trim().replace(/^["']|["']$/g, '');
}

test('qa-design-tests is user-only and within description, line, and word budgets', () => {
  const skillMd = readSkillFile('SKILL.md');
  const openaiYaml = readSkillFile(path.join('agents', 'openai.yaml'));

  assert.match(skillMd, /^disable-model-invocation:\s*true$/m);
  assert.match(openaiYaml, /allow_implicit_invocation:\s*false/);
  assert.match(openaiYaml, /display_name:/);
  assert.match(openaiYaml, /short_description:/);

  const desc = extractDescription(skillMd);
  const words = desc.split(/\s+/).filter(Boolean);
  assert.ok(words.length <= 18, `qa-design-tests description words (${words.length}) must be <= 18`);
  assert.ok(desc.length <= 150, `qa-design-tests description chars (${desc.length}) must be <= 150`);
  assert.doesNotMatch(desc, /\b(?:use when|triggers when)\b/i);

  assert.ok(
    !skillMd.includes('**Completion criterion:**'),
    'qa-design-tests SKILL.md must prune Completion criterion footers'
  );
  assert.match(skillMd, /docs\/qa-harness-contract\.md.*\(if present\)/i);
  assert.doesNotMatch(skillMd, /never blindly/i, 'qa-design-tests SKILL.md should use positive technique selection framing');

  const lines = skillMd.split(/\r?\n/).length;
  assert.ok(lines < 500, `SKILL.md must be < 500 lines (got ${lines})`);
  const body = skillMd.replace(/^---[\s\S]*?---\s*/, '');
  const bodyWords = body.trim().split(/\s+/).filter(Boolean).length;
  assert.ok(bodyWords <= 2000, `SKILL.md body should be <= 2,000 words (got ${bodyWords})`);
});

test('qa-design-tests covers condition-triggered techniques, Anti-Bloat Cap, multi-layer oracles, and dual entry', () => {
  const skillMd = readSkillFile('SKILL.md');
  const techniques = readSkillFile(path.join('references', 'test-design-techniques.md'));

  for (const term of [
    'Equivalence Partitioning',
    'Boundary Value Analysis',
    'Decision Tables',
    'State Transitions',
    'Pairwise',
    'Anti-Bloat Cap',
    '[UI/API]',
    '[DB/State]',
    '[Side-Effects]',
    '[Unobserved - black-box]',
  ]) {
    assert.ok(
      skillMd.includes(term) && techniques.includes(term),
      `SKILL.md and reference must include "${term}"`
    );
  }

  assert.match(techniques, /illegal transitions/i);
  assert.match(techniques, /skipped-guard transitions/i);
  assert.match(skillMd, /qa-plan-tests/);
  assert.match(skillMd, /Scripted TC/);
  assert.match(skillMd, /standalone lightweight triage/i);
  assert.match(skillMd, /Needs Clarification \(Spec Ambiguity\)/);
  assert.match(skillMd, /No Raw Secrets Rule/);
});

test('qa-design-tests template and SKILL.md enforce 10-field schema, ID stability, and RFC 4180 prompt fallback', () => {
  const skillMd = readSkillFile('SKILL.md');
  const template = readSkillFile(path.join('templates', 'test-suite.md'));

  assert.match(template, /^## Suite Metadata$/m);
  assert.match(template, /^## Section: /m);
  assert.match(template, /^### TC-<AREA>-001:/m);
  assert.match(template, /^### \[Deprecated\] TC-<AREA>-002:/m);

  for (const field of [
    'Priority',
    'Type',
    'Requirement Ref',
    'Automation Candidate',
    'Preconditions',
    'Steps',
    'Expected Result',
  ]) {
    assert.ok(template.includes(`**${field}**`), `Template missing field "**${field}**"`);
  }

  assert.match(skillMd, /max \+ 1/);
  assert.match(skillMd, /\[Deprecated\]/);
  assert.match(skillMd, /scripts\/export-csv\.mjs/);
  assert.match(skillMd, /RFC 4180/i);
  assert.match(skillMd, /TestRail Single-Row/i);
  assert.match(skillMd, /TestRail Multi-Row/i);
  assert.match(skillMd, /Google Sheets CSV/i);
  assert.match(skillMd, /summary-first/i);
  assert.match(skillMd, /index-first/i);
  assert.match(skillMd, /Tracer-Bullet Slice/);
  assert.match(skillMd, /\bBatch\b/i);
  assert.match(skillMd, /\bSlice-First\b/i);
  assert.match(skillMd, /--validate-only/);
  assert.match(skillMd, /## Suite Metadata/);
  assert.match(skillMd, /qa-execute-tests/);
  assert.match(template, /Tracer-Bullet Slice/);
});

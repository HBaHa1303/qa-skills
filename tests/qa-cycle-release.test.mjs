import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(__dirname, '..');
const SKILL_DIR = path.join(REPO_ROOT, 'skills', 'qa-cycle-release');
const VALIDATOR_PATH = path.join(REPO_ROOT, 'scripts', 'validate-skills.mjs');

function readSkillFile(relPath) {
  return fs.readFileSync(path.join(SKILL_DIR, relPath), 'utf8');
}

test('qa-cycle-release passes validate-skills --strict with 0 errors and 0 warnings', () => {
  assert.ok(fs.existsSync(SKILL_DIR), 'skills/qa-cycle-release directory must exist');
  const res = spawnSync(process.execPath, [VALIDATOR_PATH, '--strict'], {
    cwd: REPO_ROOT,
    encoding: 'utf8',
  });
  const output = res.stdout + res.stderr;
  assert.equal(res.status, 0, output);
  assert.match(output, /Errors:\s*0,\s*Warnings:\s*0/);

  const skillLines = output
    .split(/\r?\n/)
    .filter((line) => line.includes('skills/qa-cycle-release'));
  assert.deepEqual(
    skillLines,
    [],
    `Expected no warnings or errors for qa-cycle-release, got:\n${skillLines.join('\n')}`
  );
});

test('qa-cycle-release enforces user-only invocation parity, neutral references, and line/word budgets', () => {
  const skillMd = readSkillFile('SKILL.md');
  const openaiYaml = readSkillFile(path.join('agents', 'openai.yaml'));

  assert.match(skillMd, /^---\r?\nname:\s*qa-cycle-release\r?\n/);
  assert.match(skillMd, /^disable-model-invocation:\s*true$/m);
  assert.match(openaiYaml, /display_name:\s*["']?QA Cycle Release["']?/);
  assert.match(openaiYaml, /short_description:\s*.+/);
  assert.match(openaiYaml, /allow_implicit_invocation:\s*false/);

  const lines = skillMd.replace(/\r\n/g, '\n').trimEnd().split('\n').length;
  assert.ok(lines < 500, `SKILL.md must be < 500 lines (got ${lines})`);
  const body = skillMd.replace(/^---\r?\n[\s\S]*?\r?\n---\r?\n/, '');
  const words = body.trim().split(/\s+/).filter(Boolean).length;
  assert.ok(words <= 2000, `SKILL.md body must be <= 2,000 words (got ${words})`);

  assert.doesNotMatch(skillMd, /call\s+the\s+Skill\s+tool/i);
  assert.doesNotMatch(skillMd, /\$\{CLAUDE_/);
  assert.doesNotMatch(skillMd, /\$ARGUMENTS\b/);
  assert.doesNotMatch(skillMd, /~\/\.claude\//);
  assert.doesNotMatch(skillMd, /~\/\.gemini\//);
  assert.match(skillMd, /\.agents\/skills\//);
  assert.match(skillMd, /references\/inline-fallbacks\.md/);
});

test('qa-cycle-release defines release pipeline, graceful diff-audit skip, and Unverified marking', () => {
  const skillMd = readSkillFile('SKILL.md');

  for (const token of [
    'qa-audit-diff',
    'qa-audit-coverage',
    'qa-release-gate',
    'Unverified',
    'skipped_stages',
    'diff-audit',
    'coverage-audit',
    'defect-scan',
    'release-gate',
    'English',
    'Vietnamese',
    'Artifact language',
    'No Raw Secrets Rule',
  ]) {
    assert.ok(skillMd.includes(token), `SKILL.md must document "${token}"`);
  }

  assert.match(skillMd, /diff-audit:\s*no git diff/i);
  assert.match(skillMd, /empty.*stub|stub.*file/i);
  assert.match(skillMd, /never evaluates `Defect`s|never evaluates.*Defect.*Go.*No-Go/is);
});

test('qa-cycle-release coordinates coverage audit alongside repo-wide S1/S2 plus diff-touched open-Defect scan', () => {
  const skillMd = readSkillFile('SKILL.md');

  assert.match(skillMd, /docs\/qa\/bug-tracker\.md/);
  assert.match(skillMd, /docs\/agents\/issue-tracker\.md/);
  assert.match(skillMd, /\.qa\/bugs\//);
  assert.match(skillMd, /S1.*S2|S1-Blocker.*S2-Critical/s);
  assert.match(skillMd, /P0.*P1|P0-Immediate.*P1-High/s);
  assert.match(skillMd, /blocker/i);
  assert.match(skillMd, /diff-changed|changed in the release diff|touching.*diff/i);
});

test('qa-cycle-release enforces critical-gap pause checkpoint and 2-step Draft-then-Confirm release gate', () => {
  const skillMd = readSkillFile('SKILL.md');

  assert.match(skillMd, /Critical-Gap Checkpoint/i);
  assert.match(skillMd, /Uncovered/);
  assert.match(skillMd, /Weak-False-Confidence/);
  assert.match(skillMd, /S1-Blocker/);
  assert.match(skillMd, /qa-design-tests/);
  assert.match(skillMd, /qa-investigate-defect/);
  assert.match(skillMd, /Waiver/);
  assert.match(skillMd, /Draft-then-Confirm|Draft Gate Summary/i);
  assert.match(skillMd, /Final `Release Gate` Report|Final Release Gate Report/i);
});

test('qa-cycle-release enforces context-light checkpoint frontmatter and <= 25-line Handoff Summary resume rule', () => {
  const skillMd = readSkillFile('SKILL.md');

  for (const field of [
    'skill',
    'stage',
    'status',
    'target',
    'slug',
    'date',
    'artifact_language',
    'confidence',
    'upstream_refs',
    'skipped_stages',
  ]) {
    assert.ok(skillMd.includes(field), `Checkpoint frontmatter must document "${field}"`);
  }

  for (const artifactPath of [
    '.qa/reports/<slug>-diff-audit.md',
    '.qa/reports/<slug>-coverage-audit.md',
    '.qa/reports/<slug>-defect-scan.md',
    '.qa/reports/<slug>-release-gate.md',
  ]) {
    assert.ok(skillMd.includes(artifactPath), `SKILL.md must reference "${artifactPath}"`);
  }

  assert.match(skillMd, /## Handoff Summary/);
  assert.match(skillMd, /<=\s*25/);
  assert.match(skillMd, /resume/i);
  assert.match(skillMd, /subagent/i);
  assert.match(skillMd, /metadata-only/i);
  assert.match(skillMd, /fresh session/i);
});

test('references/inline-fallbacks.md has TOC if > 100 lines and covers all release stages and schemas', () => {
  const fallbacks = readSkillFile(path.join('references', 'inline-fallbacks.md'));
  const lineCount = fallbacks.replace(/\r\n/g, '\n').split('\n').length;
  if (lineCount > 100) {
    assert.match(fallbacks, /^## Table of Contents$/m);
  }

  for (const token of [
    'qa-audit-diff',
    'qa-audit-coverage',
    'defect-scan',
    'qa-release-gate',
    '## Handoff Summary',
    'skipped_stages',
    'upstream_refs',
    'Waiver ID',
    'Confirmed (Yes/No)',
    'Draft Gate Summary',
    'Final Release Gate Report',
    '.qa/bugs/',
  ]) {
    assert.ok(fallbacks.includes(token), `inline-fallbacks.md must cover "${token}"`);
  }
});

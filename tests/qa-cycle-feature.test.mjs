import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(__dirname, '..');
const SKILL_DIR = path.join(REPO_ROOT, 'skills', 'qa-cycle-feature');
const VALIDATOR_PATH = path.join(REPO_ROOT, 'scripts', 'validate-skills.mjs');

function readSkillFile(relPath) {
  return fs.readFileSync(path.join(SKILL_DIR, relPath), 'utf8');
}

test('qa-cycle-feature passes validate-skills --strict with 0 errors and 0 warnings', () => {
  assert.ok(fs.existsSync(SKILL_DIR), 'skills/qa-cycle-feature directory must exist');
  const res = spawnSync(process.execPath, [VALIDATOR_PATH, '--strict'], {
    cwd: REPO_ROOT,
    encoding: 'utf8',
  });
  const output = res.stdout + res.stderr;
  assert.equal(res.status, 0, output);
  assert.match(output, /Errors:\s*0,\s*Warnings:\s*0/);

  const skillLines = output
    .split(/\r?\n/)
    .filter((line) => line.includes('skills/qa-cycle-feature'));
  assert.deepEqual(
    skillLines,
    [],
    `Expected no warnings or errors for qa-cycle-feature, got:\n${skillLines.join('\n')}`
  );
});

test('qa-cycle-feature enforces user-only invocation parity, neutral references, and line/word budgets', () => {
  const skillMd = readSkillFile('SKILL.md');
  const openaiYaml = readSkillFile(path.join('agents', 'openai.yaml'));

  assert.match(skillMd, /^disable-model-invocation:\s*true$/m);
  assert.match(openaiYaml, /display_name:/);
  assert.match(openaiYaml, /short_description:/);
  assert.match(openaiYaml, /allow_implicit_invocation:\s*false/);

  const lines = skillMd.split(/\r?\n/).length;
  assert.ok(lines < 500, `SKILL.md must be < 500 lines (got ${lines})`);
  const body = skillMd.replace(/^---[\s\S]*?---\s*/, '');
  const words = body.trim().split(/\s+/).filter(Boolean).length;
  assert.ok(words <= 2000, `SKILL.md body must be <= 2,000 words (got ${words})`);

  assert.doesNotMatch(skillMd, /call\s+the\s+Skill\s+tool/i);
  assert.doesNotMatch(skillMd, /\$\{CLAUDE_/);
  assert.doesNotMatch(skillMd, /\$ARGUMENTS\b/);
  assert.doesNotMatch(skillMd, /~\/\.claude\//);
  assert.match(skillMd, /\.agents\/skills\//);
  assert.match(skillMd, /references\/inline-fallbacks\.md/);
});

test('qa-cycle-feature defines all 4 input routing modes, Pillar 1 auto-skip, and narrow Opaque escalation', () => {
  const skillMd = readSkillFile('SKILL.md');

  assert.match(skillMd, /Spec\s*\/\s*UI only/i);
  assert.match(skillMd, /Spec\s*\+\s*Repo/i);
  assert.match(skillMd, /Spec\s*\+\s*Diff\s*\/\s*PR/i);
  assert.match(skillMd, /Code\s*\/\s*PR-only/i);

  assert.match(skillMd, /spec-interrogation:\s*code\/PR-only input/);
  assert.match(skillMd, /empty.*stub|stub.*file/i);
  assert.match(skillMd, /Opaque/);
  assert.match(skillMd, /qa-audit-diff/);
  assert.match(skillMd, /qa-audit-codebase/);
  assert.match(skillMd, /qa-interrogate-spec/);
  assert.match(skillMd, /qa-plan-tests/);
  assert.match(skillMd, /qa-design-tests/);
});

test('qa-cycle-feature enforces context-light checkpoint frontmatter and <= 25-line Handoff Summary resume rule', () => {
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
    '.qa/reports/<slug>-spec-interrogation.md',
    '.qa/reports/<slug>-diff-audit.md',
    '.qa/reports/<slug>-codebase-dossier.md',
    '.qa/reports/<slug>-plan.md',
    '.qa/suites/<slug>.md',
  ]) {
    assert.ok(skillMd.includes(artifactPath), `SKILL.md must reference "${artifactPath}"`);
  }

  assert.match(skillMd, /## Handoff Summary/);
  assert.match(skillMd, /<=\s*25/);
  assert.match(skillMd, /resume/i);
  assert.match(skillMd, /subagent/i);
  assert.match(skillMd, /fresh session/i);
});

test('qa-cycle-feature defines Checkpoint-and-Confirm loop, batch assumptions opt-in, and conditional CSV export', () => {
  const skillMd = readSkillFile('SKILL.md');

  assert.match(skillMd, /Continue/);
  assert.match(skillMd, /Adjust/);
  assert.match(skillMd, /Stop/);
  assert.match(skillMd, /run full cycle with assumptions/i);
  assert.match(skillMd, /\[ASSUMPTION - NEEDS SIGN-OFF\]/);

  assert.match(skillMd, /docs\/qa\/test-export\.md/);
  assert.match(skillMd, /\.qa\/exports\//);
  assert.match(skillMd, /TestRail/);
  assert.match(skillMd, /Google Sheets/);
});

test('references/inline-fallbacks.md covers all 5 sibling skills, checkpoint schemas, and CSV fallback', () => {
  const fallbacks = readSkillFile(path.join('references', 'inline-fallbacks.md'));
  const lineCount = fallbacks.split(/\r?\n/).length;
  if (lineCount > 100) {
    assert.match(fallbacks, /^## Table of Contents$/m);
  }

  for (const sibling of [
    'qa-interrogate-spec',
    'qa-audit-diff',
    'qa-audit-codebase',
    'qa-plan-tests',
    'qa-design-tests',
  ]) {
    assert.ok(fallbacks.includes(sibling), `inline-fallbacks.md must cover "${sibling}"`);
  }

  assert.match(fallbacks, /## Handoff Summary/);
  assert.match(fallbacks, /skipped_stages/);
  assert.match(fallbacks, /RFC 4180/i);
  assert.match(fallbacks, /\[UI\/API\]/);
  assert.match(fallbacks, /\[DB\/State\]/);
  assert.match(fallbacks, /\[Side-Effects\]/);
});

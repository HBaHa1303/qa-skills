import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(__dirname, '..');
const SKILL_DIR = path.join(REPO_ROOT, 'skills', 'qa-release-gate');
const VALIDATOR_PATH = path.join(REPO_ROOT, 'scripts', 'validate-skills.mjs');

function readSkillFile(relPath) {
  return fs.readFileSync(path.join(SKILL_DIR, relPath), 'utf8');
}

test('qa-release-gate skill files exist and pass validate-skills --strict with 0 errors and 0 warnings', () => {
  for (const relPath of [
    'SKILL.md',
    'agents/openai.yaml',
    'references/gating-rubric-and-waivers.md',
    'references/report-template.md',
  ]) {
    const fullPath = path.join(SKILL_DIR, relPath);
    assert.ok(fs.existsSync(fullPath), `Expected ${relPath} to exist`);
  }

  const res = spawnSync(process.execPath, [VALIDATOR_PATH, '--strict'], {
    cwd: REPO_ROOT,
    encoding: 'utf8',
  });
  const output = res.stdout + res.stderr;
  assert.equal(res.status, 0, output);
  assert.match(output, /Errors:\s*0,\s*Warnings:\s*0/);

  const skillLines = output
    .split(/\r?\n/)
    .filter((line) => line.includes('skills/qa-release-gate'));
  assert.deepEqual(
    skillLines,
    [],
    `Unexpected validator output for qa-release-gate:\n${skillLines.join('\n')}`
  );
});

test('qa-release-gate SKILL.md and openai.yaml enforce user-only invocation parity and size budgets', () => {
  const skillMd = readSkillFile('SKILL.md');
  const openaiYaml = readSkillFile(path.join('agents', 'openai.yaml'));

  assert.match(skillMd, /^---\r?\nname:\s*qa-release-gate\r?\n/);
  assert.match(skillMd, /^disable-model-invocation:\s*true$/m);
  assert.match(openaiYaml, /display_name:\s*["']?QA Release Gate["']?/);
  assert.match(openaiYaml, /short_description:\s*.+/);
  assert.match(openaiYaml, /allow_implicit_invocation:\s*false/);

  const lines = skillMd.replace(/\r\n/g, '\n').trimEnd().split('\n');
  assert.ok(lines.length < 500, `SKILL.md has ${lines.length} lines (expected < 500)`);

  const body = skillMd.replace(/^---\r?\n[\s\S]*?\r?\n---\r?\n/, '');
  const words = body.trim().split(/\s+/).filter(Boolean);
  assert.ok(words.length <= 2000, `SKILL.md body has ${words.length} words (expected <= 2000)`);

  assert.doesNotMatch(skillMd, /call\s+the\s+Skill\s+tool/i);
  assert.doesNotMatch(skillMd, /\$\{CLAUDE_/);
  assert.doesNotMatch(skillMd, /\$ARGUMENTS\b/);
  assert.doesNotMatch(skillMd, /~\/\.claude\//);
});

test('qa-release-gate enforces Go / Conditional-Go / No-Go rubric, S1/P0 hard No-Go, and 7-field Waiver schema', () => {
  const skillMd = readSkillFile('SKILL.md');
  const rubricMd = readSkillFile(path.join('references', 'gating-rubric-and-waivers.md'));
  const combined = `${skillMd}\n${rubricMd}`;

  for (const token of [
    'Release Gate',
    'Go',
    'Conditional-Go',
    'No-Go',
    'S1-Blocker',
    'S2-Critical',
    'S3-Major',
    'S4-Minor',
    'P0-Immediate',
    'P1-High',
    'P2-Normal',
    'P3-Low',
    'Defect',
    'Blast Radius',
    'Adequate',
    'Needs Hardening',
    'Inadequate',
    'Migration & Compatibility Defect',
    'Auth & Permission Leak',
    'Waiver',
    'English',
    'Vietnamese',
    'Artifact language',
    'No Raw Secrets Rule',
  ]) {
    assert.ok(
      combined.includes(token),
      `qa-release-gate must document "${token}"`
    );
  }

  // S1-Blocker / P0-Immediate hard No-Go rule (cannot be directly waived; fix or justified downgrade)
  assert.match(combined, /S1-Blocker[\s\S]*No-Go/i);
  assert.match(combined, /cannot be directly waived|cannot be waived/i);
  assert.match(combined, /downgrade/i);
  assert.match(combined, /rollback/i);

  // 7-field Waiver schema
  for (const waiverField of [
    'Waiver ID',
    'Item / Defect Ref',
    'Risk Description',
    'Mitigation / Workaround',
    'Follow-up Ticket & Target Deadline',
    'Approver (Human Owner)',
    'Confirmed (Yes/No)',
  ]) {
    assert.ok(
      skillMd.includes(waiverField) && rubricMd.includes(waiverField),
      `Both SKILL.md and gating-rubric-and-waivers.md must specify Waiver field "${waiverField}"`
    );
  }
  assert.match(combined, /100%/);
});

test('qa-release-gate enforces missing-evidence fail-safe, 2-step Draft-then-Confirm gate, and checkpoint schema', () => {
  const skillMd = readSkillFile('SKILL.md');
  const rubricMd = readSkillFile(path.join('references', 'gating-rubric-and-waivers.md'));
  const templateMd = readSkillFile(path.join('references', 'report-template.md'));
  const combined = `${skillMd}\n${rubricMd}\n${templateMd}`;

  // Missing-evidence fail-safe
  assert.match(skillMd, /Unverified/);
  assert.match(combined, /lightweight/i);
  assert.match(combined, /clean `Go`|prevent.*Go|block.*Go/i);
  assert.match(combined, /qa-audit-diff/);
  assert.match(combined, /qa-audit-coverage/);
  assert.match(combined, /metadata-only/i);
  assert.match(combined, /fresh session/i);

  // 2-step Draft-then-Confirm human gate
  assert.match(skillMd, /Draft Gate Summary/);
  assert.match(skillMd, /Final `Release Gate` Report|Final Release Gate Report/);
  assert.match(skillMd, /wait for explicit human confirmation|wait for human/i);

  // Reference TOC check when > 100 lines
  for (const [refName, refContent] of [
    ['gating-rubric-and-waivers.md', rubricMd],
    ['report-template.md', templateMd],
  ]) {
    const lineCount = refContent.replace(/\r\n/g, '\n').split('\n').length;
    if (lineCount > 100) {
      assert.match(refContent, /^## Table of Contents$/m, `${refName} (>100 lines) requires TOC`);
    }
  }

  // Checkpoint YAML frontmatter + <= 25 line Handoff Summary + Draft/Final report schemas
  for (const templateToken of [
    'skill: qa-release-gate',
    'stage: release-gate',
    'artifact_language:',
    'upstream_refs:',
    'skipped_stages:',
    '## Handoff Summary',
    '-release-gate.md',
    'Draft Gate Summary',
    'Final Release Gate Report',
    'Waiver ID',
    'Confirmed (Yes/No)',
  ]) {
    assert.ok(
      templateMd.includes(templateToken),
      `references/report-template.md must include "${templateToken}"`
    );
  }
  assert.match(skillMd, /\.qa\/reports\/<slug>-release-gate\.md/);
  assert.match(templateMd, /<=\s*25/);
});

test('qa-release-gate enforces #61 SSOT pointer, user-only budget, positive framing, extracted handoff, and canonical checkpoint frontmatter', () => {
  const skillMd = readSkillFile('SKILL.md');
  const templateMd = readSkillFile(path.join('references', 'report-template.md'));

  const descMatch = /^description:\s*(.+)$/m.exec(skillMd);
  assert.ok(descMatch, 'SKILL.md must have single-line description');
  const desc = descMatch[1].trim().replace(/^["']|["']$/g, '');
  const words = desc.split(/\s+/).filter(Boolean);
  assert.ok(words.length <= 18, `qa-release-gate description words (${words.length}) must be <= 18`);
  assert.ok(desc.length <= 150, `qa-release-gate description chars (${desc.length}) must be <= 150`);
  assert.doesNotMatch(desc, /\b(?:use when|triggers when)\b/i);

  assert.match(skillMd, /docs\/qa-harness-contract\.md.*\(if present\)/i);
  assert.ok(!skillMd.includes('**Completion criterion:**'), 'qa-release-gate must prune Completion criterion footers');

  // Positive framing on Approver while preserving hard-trap guardrails
  assert.doesNotMatch(skillMd, /never "TBD" or "team"/i);
  assert.match(skillMd, /reject placeholder/i);
  assert.match(skillMd, /never assume clean status without evidence/i);
  assert.match(skillMd, /cannot be directly waived/i);

  // Extracted dedicated handoff line
  assert.ok(skillMd.includes('(user-only: /qa-retro)'));

  // Canonical checkpoint frontmatter in references/report-template.md
  assert.ok(templateMd.includes('status: <complete | partial | blocked>'));
  assert.ok(templateMd.includes('confidence: <high | medium | low>'));
  assert.match(templateMd, /^## Handoff Summary$/m);
});

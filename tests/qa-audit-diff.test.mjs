import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(__dirname, '..');
const SKILL_DIR = path.join(REPO_ROOT, 'skills', 'qa-audit-diff');
const VALIDATOR_PATH = path.join(REPO_ROOT, 'scripts', 'validate-skills.mjs');

function readSkillFile(relPath) {
  return fs.readFileSync(path.join(SKILL_DIR, relPath), 'utf8');
}

test('qa-audit-diff skill files exist and pass validate-skills --strict with 0 errors and 0 warnings', () => {
  for (const relPath of [
    'SKILL.md',
    'agents/openai.yaml',
    'references/failure-mode-probes.md',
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

  const qaAuditDiffLines = output
    .split(/\r?\n/)
    .filter((line) => line.includes('skills/qa-audit-diff'));
  assert.deepEqual(qaAuditDiffLines, [], `Unexpected validator output:\n${qaAuditDiffLines.join('\n')}`);
});

test('qa-audit-diff SKILL.md and openai.yaml enforce model-invocable portability and size budgets', () => {
  const skillMd = readSkillFile('SKILL.md');
  const openaiYaml = readSkillFile('agents/openai.yaml');

  assert.match(skillMd, /^---\r?\nname:\s*qa-audit-diff\r?\n/);
  assert.doesNotMatch(skillMd, /^disable-model-invocation:/m);
  assert.match(openaiYaml, /display_name:\s*["']?QA Audit Diff["']?/);
  assert.match(openaiYaml, /short_description:\s*.+/);
  assert.doesNotMatch(openaiYaml, /allow_implicit_invocation:\s*false/);

  const lines = skillMd.replace(/\r\n/g, '\n').trimEnd().split('\n');
  assert.ok(lines.length < 500, `SKILL.md has ${lines.length} lines (expected < 500)`);

  const descMatch = skillMd.match(/^description:\s*(.+)$/m);
  assert.ok(descMatch, 'SKILL.md must define description');
  const desc = descMatch[1].trim();
  const descWords = desc.split(/\s+/).filter(Boolean);
  assert.ok(descWords.length <= 25, `description has ${descWords.length} words (expected <= 25)`);
  assert.ok(desc.length <= 195, `description has ${desc.length} chars (expected <= 195)`);

  const body = skillMd.replace(/^---\r?\n[\s\S]*?\r?\n---\r?\n/, '');
  const words = body.trim().split(/\s+/).filter(Boolean);
  assert.ok(words.length <= 2000, `SKILL.md body has ${words.length} words (expected <= 2000)`);
  assert.doesNotMatch(skillMd, /\*\*Completion criterion:\*\*/i);
});

test('qa-audit-diff covers all #18 acceptance criteria, 10 failure modes, and evidence tags', () => {
  const skillMd = readSkillFile('SKILL.md');
  const probesMd = readSkillFile('references/failure-mode-probes.md');
  const templateMd = readSkillFile('references/report-template.md');

  const requiredInSkill = [
    'read-only',
    'No Raw Secrets Rule',
    'Diff-Only Mode',
    '15',
    '600',
    'Tier 1',
    'Tier 2',
    'Blind Spots',
    'Blast Radius',
    '1-hop',
    'sibling',
    'file:line',
    'Confirmed-in-Code',
    'Inferred-from-Pattern',
    'Opaque',
    'Diff Risk Posture',
    'High-Risk',
    'Medium-Risk',
    'Low-Risk',
    'Must-Verify Before Merge',
    '.qa/reports/',
    'Vietnamese',
  ];
  for (const token of requiredInSkill) {
    assert.ok(
      skillMd.toLowerCase().includes(token.toLowerCase()),
      `SKILL.md must reference "${token}"`
    );
  }

  const tenClasses = [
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
  for (const cls of tenClasses) {
    assert.ok(probesMd.includes(cls), `references/failure-mode-probes.md must cover "${cls}"`);
  }
  assert.match(skillMd, /all 10\s+(?:canonical\s+)?`?Failure Mode`?\s+classes/i);
  assert.match(
    skillMd,
    /Read \[references\/failure-mode-probes\.md\]\(references\/failure-mode-probes\.md\) before /
  );
  assert.match(skillMd, /docs\/qa-harness-contract\.md.*\(if present\)/);

  for (const templateToken of [
    'skill: qa-audit-diff',
    'stage: diff-audit',
    'status: <complete | partial | blocked>',
    'confidence: <high | medium | low>',
    'artifact_language:',
    'upstream_refs:',
    'skipped_stages:',
    '## Handoff Summary',
    'Diff Scope & Risk Summary',
    'Outward Blast Radius',
    '10-Class Failure Mode Findings',
    'Diff Test-Gap & Must-Verify Before Merge',
    'Blind Spots',
  ]) {
    assert.ok(
      templateMd.includes(templateToken),
      `references/report-template.md must include "${templateToken}"`
    );
  }
});

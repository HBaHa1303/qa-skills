import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(__dirname, '..');
const SKILL_DIR = path.join(REPO_ROOT, 'skills', 'qa-audit-coverage');
const VALIDATOR_PATH = path.join(REPO_ROOT, 'scripts', 'validate-skills.mjs');

function readSkillFile(relPath) {
  return fs.readFileSync(path.join(SKILL_DIR, relPath), 'utf8');
}

test('qa-audit-coverage skill files exist and pass validate-skills --strict with 0 errors and 0 warnings', () => {
  for (const relPath of [
    'SKILL.md',
    'agents/openai.yaml',
    'references/audit-heuristics.md',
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
    .filter((line) => line.includes('skills/qa-audit-coverage'));
  assert.deepEqual(
    skillLines,
    [],
    `Unexpected validator output for qa-audit-coverage:\n${skillLines.join('\n')}`
  );
});

test('qa-audit-coverage SKILL.md and openai.yaml enforce model-invocable portability and size budgets', () => {
  const skillMd = readSkillFile('SKILL.md');
  const openaiYaml = readSkillFile('agents/openai.yaml');

  assert.match(skillMd, /^---\r?\nname:\s*qa-audit-coverage\r?\n/);
  assert.doesNotMatch(skillMd, /^disable-model-invocation:/m);
  assert.match(openaiYaml, /display_name:\s*["']?QA Audit Coverage["']?/);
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

test('qa-audit-coverage covers all #24 & #11 acceptance criteria, 6 heuristics, 10 failure modes, and checkpoint schema', () => {
  const skillMd = readSkillFile('SKILL.md');
  const heuristicsMd = readSkillFile('references/audit-heuristics.md');
  const templateMd = readSkillFile('references/report-template.md');
  const combined = `${skillMd}\n${heuristicsMd}\n${templateMd}`;

  const requiredInSkill = [
    'read-only',
    'No Raw Secrets Rule',
    'English',
    'Vietnamese',
    'Artifact language',
    'Testable Acceptance Criterion',
    '.qa/suites/',
    'False-Confidence Test',
    'Test Oracle',
    'Covered-Adequate',
    'Weak-False-Confidence',
    'Partial',
    'Uncovered',
    'Designed (Manual-Only)',
    'Adequate',
    'Needs Hardening',
    'Inadequate',
    'qa-release-gate',
    'qa-design-tests',
    '.qa/reports/',
  ];
  for (const token of requiredInSkill) {
    assert.ok(
      skillMd.toLowerCase().includes(token.toLowerCase()),
      `SKILL.md must reference "${token}"`
    );
  }

  // Must explicitly exclude Defect triage/evaluation and Go/No-Go release decisions
  assert.match(skillMd, /Defect/i);
  assert.match(skillMd, /Go.*No-Go|Conditional-Go/i);

  // Must work without line-coverage tooling and treat % line/branch coverage as secondary
  assert.match(combined, /line\/branch coverage|line-coverage/i);
  assert.match(combined, /secondary/i);

  // All 6 False-Confidence Test heuristics must be documented
  for (const heuristicPattern of [
    /tautological|trivial/i,
    /over-mocking/i,
    /happy-path-only/i,
    /multi-layer|side-effect/i,
    /snapshot|over-broad/i,
    /shared-state|timing-brittle|sleep|swallow/i,
  ]) {
    assert.match(skillMd, heuristicPattern, `SKILL.md must cover heuristic ${heuristicPattern}`);
    assert.match(
      heuristicsMd,
      heuristicPattern,
      `references/audit-heuristics.md must cover heuristic ${heuristicPattern}`
    );
  }

  // All 10 Failure Mode classes must be present in references/audit-heuristics.md,
  // with a hook and imperative Read pointer in SKILL.md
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
    assert.ok(heuristicsMd.includes(cls), `references/audit-heuristics.md must cover "${cls}"`);
  }
  assert.match(skillMd, /all 10\s+`?Failure Mode`?\s+classes/i);
  assert.match(
    skillMd,
    /Read \[references\/audit-heuristics\.md\]\(references\/audit-heuristics\.md\) before /
  );
  assert.match(skillMd, /docs\/qa-harness-contract\.md.*\(if present\)/);

  // Checkpoint YAML frontmatter + <= 25 line Handoff Summary + 5-part report schema
  for (const templateToken of [
    'skill: qa-audit-coverage',
    'stage: coverage-audit',
    'status: <complete | partial | blocked>',
    'confidence: <high | medium | low>',
    'artifact_language:',
    'upstream_refs:',
    'skipped_stages:',
    '## Handoff Summary',
    'Summary Verdict & Counts',
    'Traceability Matrix',
    'Failure Mode',
    'False-Confidence Test',
    'Prioritized Gap List',
    '-coverage-audit.md',
  ]) {
    assert.ok(
      templateMd.includes(templateToken),
      `references/report-template.md must include "${templateToken}"`
    );
  }

  // Large-suite smart-zone triage and summary-first upstream intake
  assert.match(skillMd, />\s*15`?\s+automated test files/i);
  assert.match(skillMd, /summary-first/i);
  assert.match(skillMd, /skipping\s+`?### \[Deprecated\] TC-\*`?\s+bodies/i);
});

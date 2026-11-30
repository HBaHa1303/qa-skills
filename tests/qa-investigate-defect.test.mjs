import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(__dirname, '..');
const SKILL_DIR = path.join(REPO_ROOT, 'skills', 'qa-investigate-defect');
const SKILL_MD_PATH = path.join(SKILL_DIR, 'SKILL.md');
const OPENAI_YAML_PATH = path.join(SKILL_DIR, 'agents', 'openai.yaml');
const REF_PROTOCOLS_PATH = path.join(SKILL_DIR, 'references', 'investigation-protocols.md');
const VALIDATOR_PATH = path.join(REPO_ROOT, 'scripts', 'validate-skills.mjs');

test('qa-investigate-defect skill files exist and pass validate-skills.mjs --strict with 0 errors and 0 warnings', () => {
  assert.ok(fs.existsSync(SKILL_MD_PATH), 'skills/qa-investigate-defect/SKILL.md must exist');
  assert.ok(fs.existsSync(OPENAI_YAML_PATH), 'skills/qa-investigate-defect/agents/openai.yaml must exist');
  assert.ok(
    fs.existsSync(REF_PROTOCOLS_PATH),
    'skills/qa-investigate-defect/references/investigation-protocols.md must exist'
  );

  const res = spawnSync(process.execPath, [VALIDATOR_PATH, '--strict'], {
    cwd: REPO_ROOT,
    encoding: 'utf8',
  });
  const output = res.stdout + res.stderr;
  assert.equal(res.status, 0, `validate-skills failed:\n${output}`);
  assert.match(output, /Errors:\s*0,\s*Warnings:\s*0/);

  const skillLines = output
    .split(/\r?\n/)
    .filter((line) => line.includes('skills/qa-investigate-defect'));
  assert.deepEqual(
    skillLines,
    [],
    `Unexpected warnings/errors for qa-investigate-defect:\n${skillLines.join('\n')}`
  );
});

test('qa-investigate-defect is model-invocable and properly paired with agents/openai.yaml', () => {
  const skillMd = fs.readFileSync(SKILL_MD_PATH, 'utf8');
  const openaiYaml = fs.readFileSync(OPENAI_YAML_PATH, 'utf8');

  assert.doesNotMatch(skillMd, /^disable-model-invocation\s*:\s*true/m);
  assert.match(skillMd, /^name:\s*qa-investigate-defect\s*$/m);
  assert.doesNotMatch(openaiYaml, /allow_implicit_invocation\s*:\s*false/);
  assert.match(openaiYaml, /display_name\s*:/);
  assert.match(openaiYaml, /short_description\s*:/);
});

test('qa-investigate-defect SKILL.md and reference cover all #22 acceptance criteria', () => {
  const skillMd = fs.readFileSync(SKILL_MD_PATH, 'utf8');
  const refDoc = fs.readFileSync(REF_PROTOCOLS_PATH, 'utf8');
  const combined = `${skillMd}\n${refDoc}`;

  // Guardrails: read-only source, read-only default tier, No Raw Secrets Rule, tracker read-only
  assert.match(skillMd, /100% read-only/i);
  assert.match(skillMd, /`read-only`/);
  assert.match(skillMd, /No Raw Secrets Rule/);
  assert.match(skillMd, /qa-triage-defect/);

  // 3-5 falsifiable hypothesis loop + stop rule
  assert.match(skillMd, /3[–-]5/);
  assert.match(skillMd, /Confirmed/);
  assert.match(skillMd, /Ruled Out/);
  assert.match(skillMd, /Inconclusive/);
  assert.match(skillMd, /Inconclusive \/ Blocked/);

  // 4-axis Flaky Behavior isolation protocol
  assert.match(skillMd, /Flaky Behavior/);
  assert.match(combined, /Concurrency/i);
  assert.match(combined, /Shared.+State|Test-Order/i);
  assert.match(combined, /Clock|Timezone/i);
  assert.match(combined, /Environment.+Network|Network Variance/i);

  // 5-block report, minimal deterministic Repro, Test Oracle, Blast Radius / Suspect Siblings
  assert.match(skillMd, /Repro/);
  assert.match(skillMd, /Test Oracle/);
  assert.match(skillMd, /Blast Radius/);
  assert.match(skillMd, /Suspect Siblings/);
  assert.match(skillMd, /Always \(Deterministic\)/);
  assert.match(skillMd, /Intermittent \(Flaky/);
  assert.match(skillMd, /Blocked \/ Inconclusive/);

  // Bilingual EN/VI support
  assert.match(skillMd, /English/i);
  assert.match(skillMd, /Vietnamese/i);
  assert.match(skillMd, /Artifact language/);
});

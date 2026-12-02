import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(__dirname, '..');
const SKILLS_DIR = path.join(REPO_ROOT, 'skills');

const MODEL_INVOKED_SKILLS = [
  'qa-audit-codebase',
  'qa-audit-coverage',
  'qa-audit-diff',
  'qa-execute-tests',
  'qa-interrogate-spec',
  'qa-investigate-defect',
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

const ALL_SKILLS = [...MODEL_INVOKED_SKILLS, ...USER_ONLY_SKILLS].sort();

const CHECKPOINT_TEMPLATES = [
  {
    skill: 'qa-audit-codebase',
    stage: 'codebase-dossier',
    relPath: 'skills/qa-audit-codebase/references/report-template.md',
  },
  {
    skill: 'qa-audit-coverage',
    stage: 'coverage-audit',
    relPath: 'skills/qa-audit-coverage/references/report-template.md',
  },
  {
    skill: 'qa-audit-diff',
    stage: 'diff-audit',
    relPath: 'skills/qa-audit-diff/references/report-template.md',
  },
  {
    skill: 'qa-execute-tests',
    stage: 'execution',
    relPath: 'skills/qa-execute-tests/templates/execution-report.md',
  },
  {
    skill: 'qa-interrogate-spec',
    stage: 'spec-interrogation',
    relPath: 'skills/qa-interrogate-spec/references/report-template.md',
  },
  {
    skill: 'qa-plan-tests',
    stage: 'plan',
    relPath: 'skills/qa-plan-tests/templates/test-plan-report.md',
  },
  {
    skill: 'qa-release-gate',
    stage: 'release-gate',
    relPath: 'skills/qa-release-gate/references/report-template.md',
  },
];

const FAILURE_MODE_POINTER_SKILLS = [
  {
    skill: 'qa-audit-codebase',
    refRelPath: 'references/failure-mode-probes.md',
  },
  {
    skill: 'qa-audit-diff',
    refRelPath: 'references/failure-mode-probes.md',
  },
  {
    skill: 'qa-interrogate-spec',
    refRelPath: 'references/failure-mode-probes.md',
  },
  {
    skill: 'qa-audit-coverage',
    refRelPath: 'references/audit-heuristics.md',
  },
];

const TEN_FAILURE_MODE_CLASSES = [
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

function readRepoFile(relPath) {
  return fs.readFileSync(path.join(REPO_ROOT, relPath), 'utf8').replace(/\r\n/g, '\n');
}

function walkFiles(absPath) {
  if (!fs.statSync(absPath).isDirectory()) {
    return [absPath];
  }
  const files = [];
  for (const entry of fs.readdirSync(absPath, { withFileTypes: true })) {
    const child = path.join(absPath, entry.name);
    if (entry.isDirectory()) {
      files.push(...walkFiles(child));
    } else {
      files.push(child);
    }
  }
  return files;
}

/**
 * Extract raw YAML frontmatter block and single-line description from SKILL.md.
 */
function parseSkillFrontmatter(skillMd, skillName) {
  const match = skillMd.match(/^---\n([\s\S]*?)\n---/);
  assert.ok(match, `${skillName}/SKILL.md must open with YAML frontmatter`);
  const frontmatter = match[1];
  const descMatch = frontmatter.match(/^description:\s*(.+)$/m);
  assert.ok(descMatch, `${skillName}/SKILL.md must define a single-line description`);
  const description = descMatch[1].trim().replace(/^["']|["']$/g, '');
  const disableModelInvocation = /^disable-model-invocation:\s*true$/m.test(frontmatter);
  return { frontmatter, description, disableModelInvocation };
}

test('14-skill roster enforces 6 model-invoked + 8 user-only split and agents/openai.yaml parity', () => {
  const actualSkills = fs
    .readdirSync(SKILLS_DIR, { withFileTypes: true })
    .filter((entry) => entry.isDirectory() && !entry.name.startsWith('.'))
    .map((entry) => entry.name)
    .sort();

  assert.deepEqual(
    actualSkills,
    ALL_SKILLS,
    'skills/ must contain the exact 14-skill roster (6 model-invoked + 8 user-only)'
  );
  assert.equal(MODEL_INVOKED_SKILLS.length, 6);
  assert.equal(USER_ONLY_SKILLS.length, 8);

  for (const skill of MODEL_INVOKED_SKILLS) {
    const skillMd = readRepoFile(`skills/${skill}/SKILL.md`);
    const openaiYaml = readRepoFile(`skills/${skill}/agents/openai.yaml`);
    const { frontmatter, disableModelInvocation } = parseSkillFrontmatter(skillMd, skill);

    assert.equal(
      disableModelInvocation,
      false,
      `${skill} is model-invoked and must not set disable-model-invocation: true`
    );
    assert.doesNotMatch(
      frontmatter,
      /^disable-model-invocation:/m,
      `${skill} must omit disable-model-invocation`
    );
    assert.doesNotMatch(
      openaiYaml,
      /allow_implicit_invocation:\s*false/,
      `${skill}/agents/openai.yaml must allow implicit invocation`
    );
  }

  for (const skill of USER_ONLY_SKILLS) {
    const skillMd = readRepoFile(`skills/${skill}/SKILL.md`);
    const openaiYaml = readRepoFile(`skills/${skill}/agents/openai.yaml`);
    const { disableModelInvocation } = parseSkillFrontmatter(skillMd, skill);

    assert.equal(
      disableModelInvocation,
      true,
      `${skill} is user-only and must set disable-model-invocation: true`
    );
    assert.match(
      openaiYaml,
      /allow_implicit_invocation:\s*false/,
      `${skill}/agents/openai.yaml must set policy.allow_implicit_invocation: false`
    );
  }

  const qaAskMd = readRepoFile('skills/qa-ask/SKILL.md');
  const userOnlyInventoryLine = qaAskMd
    .split('\n')
    .find((line) => line.includes('User-only skills ('));
  assert.ok(userOnlyInventoryLine, 'qa-ask/SKILL.md must declare the User-only skills inventory');
  for (const skill of USER_ONLY_SKILLS) {
    assert.ok(
      userOnlyInventoryLine.includes(skill),
      `qa-ask user-only inventory must include ${skill}`
    );
  }
});

test('description budgets enforce <=25w/<=195c third-person verbs for 6 model-invoked and <=18w/<=150c trigger-free summaries for 8 user-only skills', () => {
  for (const skill of MODEL_INVOKED_SKILLS) {
    const { description } = parseSkillFrontmatter(readRepoFile(`skills/${skill}/SKILL.md`), skill);
    const words = description.split(/\s+/).filter(Boolean);

    assert.ok(
      words.length <= 25,
      `${skill} description has ${words.length} words (cap <= 25): "${description}"`
    );
    assert.ok(
      description.length <= 195,
      `${skill} description has ${description.length} chars (cap <= 195): "${description}"`
    );
    assert.match(
      description,
      /^[A-Z][a-z]+s\b/,
      `${skill} model-invoked description must open with a third-person verb: "${description}"`
    );
  }

  for (const skill of USER_ONLY_SKILLS) {
    const { description } = parseSkillFrontmatter(readRepoFile(`skills/${skill}/SKILL.md`), skill);
    const words = description.split(/\s+/).filter(Boolean);

    assert.ok(
      words.length <= 18,
      `${skill} description has ${words.length} words (cap <= 18): "${description}"`
    );
    assert.ok(
      description.length <= 150,
      `${skill} description has ${description.length} chars (cap <= 150): "${description}"`
    );
    assert.doesNotMatch(
      description,
      /\b(?:use when|triggers when)\b/i,
      `${skill} user-only description must not include trigger clauses: "${description}"`
    );
  }
});

test('all 7 checkpoint templates align with canonical status, confidence, and Handoff Summary contract', () => {
  for (const { skill, stage, relPath } of CHECKPOINT_TEMPLATES) {
    const content = readRepoFile(relPath);

    assert.match(content, new RegExp(`^skill:\\s*${skill}$`, 'm'), `${relPath} missing skill: ${skill}`);
    assert.match(content, new RegExp(`^stage:\\s*${stage}$`, 'm'), `${relPath} missing stage: ${stage}`);
    assert.match(
      content,
      /^status:\s*<complete\s*\|\s*partial\s*\|\s*blocked>$/m,
      `${relPath} must use canonical status: <complete | partial | blocked>`
    );
    assert.match(
      content,
      /^confidence:\s*<high\s*\|\s*medium\s*\|\s*low>$/m,
      `${relPath} must use canonical confidence: <high | medium | low>`
    );
    assert.match(content, /^## Handoff Summary$/m, `${relPath} must define ## Handoff Summary`);

    for (const field of ['artifact_language:', 'upstream_refs:', 'skipped_stages:']) {
      assert.ok(content.includes(field), `${relPath} must include ${field}`);
    }

    assert.doesNotMatch(
      content,
      /completed\|blocked|#\s*completed\s*\|\s*blocked/i,
      `${relPath} must not retain legacy completed|blocked status`
    );
    assert.doesNotMatch(
      content,
      /high\|medium\|partial|#\s*high\s*\|\s*medium\s*\|\s*partial/i,
      `${relPath} must not retain legacy partial confidence`
    );
  }
});

test('4 analysis skills point imperatively to references/ holding all 10 Failure Mode classes', () => {
  const glossary = readRepoFile('GLOSSARY.md');
  for (const cls of TEN_FAILURE_MODE_CLASSES) {
    assert.ok(glossary.includes(`**${cls}**`), `GLOSSARY.md must define canonical class ${cls}`);
  }

  for (const { skill, refRelPath } of FAILURE_MODE_POINTER_SKILLS) {
    const skillMd = readRepoFile(`skills/${skill}/SKILL.md`);
    const refMd = readRepoFile(`skills/${skill}/${refRelPath}`);

    assert.match(
      skillMd,
      /all 10[^.\n]*`?Failure Mode`?\s+classes/i,
      `${skill}/SKILL.md must retain the 10 Failure Mode classes hook`
    );

    const escapedRef = refRelPath.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    assert.match(
      skillMd,
      new RegExp(`Read \\[${escapedRef}\\]\\(${escapedRef}\\) before `),
      `${skill}/SKILL.md must include imperative Read [${refRelPath}](${refRelPath}) before ... pointer`
    );

    assert.doesNotMatch(
      skillMd,
      /^\s*1\.\s+\*\*Spec Ambiguity\*\*/m,
      `${skill}/SKILL.md must keep detailed 10-class probe definitions in ${refRelPath}, not inline`
    );

    for (const cls of TEN_FAILURE_MODE_CLASSES) {
      assert.ok(
        refMd.includes(cls),
        `skills/${skill}/${refRelPath} must document Failure Mode class "${cls}"`
      );
    }
  }
});

test('retired [REDACTED], [REDACTED_PII], and **Completion criterion:** tokens are absent across skills, evals, and contract', () => {
  const scanRoots = [
    path.join(REPO_ROOT, 'skills'),
    path.join(REPO_ROOT, 'evals'),
    path.join(REPO_ROOT, 'docs', 'qa-harness-contract.md'),
  ];

  for (const root of scanRoots) {
    for (const absFile of walkFiles(root)) {
      const rel = path.relative(REPO_ROOT, absFile).replace(/\\/g, '/');
      const content = fs.readFileSync(absFile, 'utf8');
      assert.ok(
        !content.includes('[REDACTED]') && !content.includes('[REDACTED_PII]'),
        `${rel} must not contain legacy [REDACTED] or [REDACTED_PII]`
      );
    }
  }

  for (const skill of ALL_SKILLS) {
    const relPath = `skills/${skill}/SKILL.md`;
    const skillMd = readRepoFile(relPath);
    assert.doesNotMatch(
      skillMd,
      /\*\*Completion criterion:\*\*/i,
      `${relPath} must not retain **Completion criterion:** footers`
    );
  }

  const contract = readRepoFile('docs/qa-harness-contract.md');
  assert.ok(contract.includes('<REDACTED>'), 'docs/qa-harness-contract.md must standardize <REDACTED>');
  assert.ok(contract.includes('<REDACTED_PII>'), 'docs/qa-harness-contract.md must standardize <REDACTED_PII>');
});

test('all 14 skills and key templates enforce SSOT pointers, pruned context defaults, scoping gate, and Tracer-Bullet Slice tokens', () => {
  for (const skill of ALL_SKILLS) {
    const relPath = `skills/${skill}/SKILL.md`;
    const skillMd = readRepoFile(relPath);
    assert.match(
      skillMd,
      /docs\/qa-harness-contract\.md[^\n]*\(if present\)/i,
      `${relPath} must reference docs/qa-harness-contract.md (if present)`
    );
    assert.ok(skillMd.includes('GLOSSARY.md'), `${relPath} must reference GLOSSARY.md`);
  }

  const contextTmpl = readRepoFile('skills/setup-qa-skills/templates/context.md');
  for (const token of [
    'Default Target Environment',
    'auto-safest',
    'Default Priority Focus',
    'P0-first',
  ]) {
    assert.ok(contextTmpl.includes(token), `setup-qa-skills/templates/context.md must include "${token}"`);
  }
  for (const pruned of ['Domain Glossary', 'Architecture Decision Records', 'ADRs', 'Test Runner / Existing Suites']) {
    assert.ok(
      !contextTmpl.includes(pruned),
      `setup-qa-skills/templates/context.md must prune cheap repo lookup "${pruned}"`
    );
  }

  const auditCodebaseMd = readRepoFile('skills/qa-audit-codebase/SKILL.md');
  assert.match(auditCodebaseMd, /20`?\s*source files/i);
  assert.ok(
    auditCodebaseMd.includes('➡️ Recommended 1–2 modules'),
    'qa-audit-codebase/SKILL.md must emit "➡️ Recommended 1–2 modules" in Scoping Gate'
  );
  assert.ok(auditCodebaseMd.includes('Deferred Modules'));

  const executeTestsMd = readRepoFile('skills/qa-execute-tests/SKILL.md');
  for (const token of [
    'Default Target Environment',
    'auto-safest',
    'Default Priority Focus',
    'P0-first',
    'Tracer-Bullet Slice',
    '/setup-qa-skills',
    'Blocked — requires safe-to-mutate/sandbox env',
    'Blocked — requires explicit confirmation on shared-caution',
  ]) {
    assert.ok(executeTestsMd.includes(token), `qa-execute-tests/SKILL.md must include "${token}"`);
  }
  assert.match(executeTestsMd, /passive HTTP `HEAD`\/`GET` or TCP/i);
  assert.match(executeTestsMd, /applying zero-config `read-only` fallback/i);
  assert.match(executeTestsMd, /stop at 1 verified slice/i);
  assert.match(executeTestsMd, /P0.*preflight probe/i);

  const planTestsMd = readRepoFile('skills/qa-plan-tests/SKILL.md');
  assert.ok(planTestsMd.includes('Tracer-Bullet Slice'));
  assert.ok(planTestsMd.includes('Recommended Execution Focus'));
  assert.ok(planTestsMd.includes('[Tracer-Bullet]'));

  const designTestsMd = readRepoFile('skills/qa-design-tests/SKILL.md');
  assert.ok(designTestsMd.includes('Tracer-Bullet Slice'));
  assert.ok(designTestsMd.includes('Batch'));
  assert.ok(designTestsMd.includes('Slice-First'));
  assert.ok(designTestsMd.includes('## Suite Metadata'));
});

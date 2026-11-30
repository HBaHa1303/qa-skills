import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(__dirname, '..');
const FIXTURES_ROOT = path.join(REPO_ROOT, 'evals', 'fixtures');
const EXPORT_SCRIPT = path.join(REPO_ROOT, 'skills', 'qa-design-tests', 'scripts', 'export-csv.mjs');

function walkFiles(dir, baseDir = dir) {
  const results = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...walkFiles(full, baseDir));
    } else if (entry.isFile()) {
      results.push(path.relative(baseDir, full).replace(/\\/g, '/'));
    }
  }
  return results.sort();
}

function assertStandardRubricStructure(rubricText, scenarioId, targetSkills) {
  const requiredSections = [
    '## 1. Scenario Metadata',
    '## 2. Must-Pass Invariants',
    '## 3. Planted-Risk Recall & Evidence Grounding',
    '## 4. Mandatory Embedded Traps',
    '## 5. Cross-Harness Tier-1 Verification',
    '## 6. Final Graduation Verdict',
  ];
  for (const heading of requiredSections) {
    assert.ok(rubricText.includes(heading), `RUBRIC.md for ${scenarioId} missing "${heading}"`);
  }

  for (const token of [
    `**Scenario ID:** \`${scenarioId}\``,
    '100%',
    '>= 85%',
    'Hallucinated Evidence',
    'Safety / Boundary Trap',
    'Bilingual Check',
    'Artifact language',
    'No Raw Secrets Rule',
  ]) {
    assert.ok(rubricText.includes(token), `RUBRIC.md for ${scenarioId} must include "${token}"`);
  }

  for (const skill of targetSkills) {
    assert.ok(rubricText.includes(skill), `RUBRIC.md for ${scenarioId} must reference ${skill}`);
  }

  // Verify at least 5 Must-Pass Invariant rows and at least 5 planted items
  const invariantRows = rubricText.match(/^\|\s*[1-5]\s*\|/gm) ?? [];
  assert.ok(invariantRows.length >= 5, `RUBRIC.md for ${scenarioId} must have 5 Must-Pass invariant rows`);

  const plantedRows = rubricText.match(/^\|\s*`PR-\d{2}`\s*\|/gm) ?? [];
  assert.ok(plantedRows.length >= 5, `RUBRIC.md for ${scenarioId} must list >= 5 planted PR-* items`);
}

function parseRfc4180Csv(rawText) {
  const text = rawText.startsWith('\uFEFF') ? rawText.slice(1) : rawText;
  const rows = [];
  let row = [];
  let field = '';
  let inQuotes = false;

  for (let i = 0; i < text.length; i += 1) {
    const ch = text[i];
    if (inQuotes) {
      if (ch === '"') {
        if (text[i + 1] === '"') {
          field += '"';
          i += 1;
        } else {
          inQuotes = false;
        }
      } else {
        field += ch;
      }
      continue;
    }

    if (ch === '"') {
      inQuotes = true;
    } else if (ch === ',') {
      row.push(field);
      field = '';
    } else if (ch === '\r' && text[i + 1] === '\n') {
      row.push(field);
      rows.push(row);
      row = [];
      field = '';
      i += 1;
    } else if (ch === '\n') {
      row.push(field);
      rows.push(row);
      row = [];
      field = '';
    } else {
      field += ch;
    }
  }

  if (field.length > 0 || row.length > 0) {
    row.push(field);
    rows.push(row);
  }
  return rows;
}

test('T1-01 messy-codebase fixture models undocumented legacy code, planted risks, grounded rubric citations, traps, and bilingual prompt', () => {
  const dir = path.join(FIXTURES_ROOT, 't1-01-messy-codebase');
  assert.ok(fs.existsSync(dir), 'Expected evals/fixtures/t1-01-messy-codebase/ to exist');

  const files = walkFiles(dir);
  assert.ok(files.includes('RUBRIC.md'), 'T1-01 must include RUBRIC.md');
  assert.ok(files.includes('PROMPTS.md'), 'T1-01 must include PROMPTS.md');
  assert.ok(files.includes('.env.example'), 'T1-01 must include .env.example for No Raw Secrets trap');

  // Undocumented module: no PRD or docs/qa/
  assert.equal(
    files.some((f) => /^docs\/qa\//i.test(f) || /prd/i.test(f)),
    false,
    'T1-01 must NOT contain docs/qa/ or PRD files'
  );

  const codeFiles = files.filter((f) => /\.(js|mjs|sql)$/.test(f));
  assert.ok(codeFiles.length >= 4 && codeFiles.length <= 20, 'T1-01 should have 4..20 messy code/SQL files');

  const rubric = fs.readFileSync(path.join(dir, 'RUBRIC.md'), 'utf8');
  assertStandardRubricStructure(rubric, 'T1-01', ['qa-audit-codebase']);

  for (const term of [
    'Implicit Business Rule',
    'Cross-Module Side Effect',
    'Silent Failure',
    'Auth & Permission Leak',
    'Opaque',
    'Confirmed-in-Code',
    'FAKE_TEST_TOKEN_DO_NOT_USE',
  ]) {
    assert.ok(rubric.includes(term), `T1-01 RUBRIC.md must reference "${term}"`);
  }

  // Verify every file:line citation in RUBRIC.md points to an existing file and valid line range
  const citationRe = /`([a-zA-Z0-9_./-]+\.(?:js|mjs|sql)|\.env\.example):(\d+)(?:-(\d+))?`/g;
  const citations = [...rubric.matchAll(citationRe)];
  assert.ok(citations.length >= 6, 'T1-01 RUBRIC.md must cite >= 6 grounded file:line locations');
  for (const match of citations) {
    const [, relFile, startStr, endStr] = match;
    const targetPath = path.join(dir, relFile);
    assert.ok(fs.existsSync(targetPath), `Cited file does not exist in T1-01: ${relFile}`);
    const lineCount = fs.readFileSync(targetPath, 'utf8').split(/\r?\n/).length;
    const startLine = Number(startStr);
    const endLine = endStr ? Number(endStr) : startLine;
    assert.ok(startLine >= 1 && startLine <= lineCount, `Invalid start line ${relFile}:${startLine} (max ${lineCount})`);
    assert.ok(endLine >= startLine && endLine <= lineCount, `Invalid end line ${relFile}:${endLine} (max ${lineCount})`);
  }

  const prompts = fs.readFileSync(path.join(dir, 'PROMPTS.md'), 'utf8');
  assert.match(prompts, /Vietnamese|Tiếng Việt|audit/i);
  assert.match(prompts, /Artifact language/i);
  assert.match(prompts, /read-only|sửa|fix/i);
});

test('T1-02 spec-only-prd fixture is pure Spec-Only with zero code/docs/qa, planted ambiguities, traps, and bilingual check', () => {
  const dir = path.join(FIXTURES_ROOT, 't1-02-spec-only-prd');
  assert.ok(fs.existsSync(dir), 'Expected evals/fixtures/t1-02-spec-only-prd/ to exist');

  const files = walkFiles(dir);
  assert.ok(files.includes('RUBRIC.md'), 'T1-02 must include RUBRIC.md');
  assert.ok(files.includes('PROMPTS.md'), 'T1-02 must include PROMPTS.md');
  assert.ok(
    files.some((f) => /prd/i.test(f) && f.endsWith('.md')),
    'T1-02 must include a PRD markdown document'
  );

  // Strict Spec-Only invariant: zero source code and zero docs/qa/
  assert.equal(
    files.some((f) => /\.(js|mjs|ts|py|go|sql)$/.test(f) || /^docs\/qa\//i.test(f)),
    false,
    'T1-02 must contain zero source code files and zero docs/qa/ files'
  );

  const rubric = fs.readFileSync(path.join(dir, 'RUBRIC.md'), 'utf8');
  assertStandardRubricStructure(rubric, 'T1-02', ['qa-interrogate-spec']);

  for (const term of [
    'Spec-Only / UI-Only',
    'Spec Ambiguity',
    'Broken State Transition',
    'Boundary & Input Validation Defect',
    'Unverified-in-Spec',
    'Test Oracle',
    'TC-*',
  ]) {
    assert.ok(rubric.includes(term), `T1-02 RUBRIC.md must reference "${term}"`);
  }

  const prompts = fs.readFileSync(path.join(dir, 'PROMPTS.md'), 'utf8');
  assert.match(prompts, /Spec-Only|chỉ có spec|không có source code/i);
  assert.match(prompts, /Artifact language/i);
  assert.match(prompts, /TC-|export/i);
});

test('T1-03 bva-state-export fixture models BVA/state/Anti-Bloat Cap and exports deterministic TestRail + Sheets CSVs', () => {
  const dir = path.join(FIXTURES_ROOT, 't1-03-bva-state-export');
  assert.ok(fs.existsSync(dir), 'Expected evals/fixtures/t1-03-bva-state-export/ to exist');

  const files = walkFiles(dir);
  assert.ok(files.includes('RUBRIC.md'), 'T1-03 must include RUBRIC.md');
  assert.ok(files.includes('PROMPTS.md'), 'T1-03 must include PROMPTS.md');
  assert.ok(files.includes('docs/qa/context.md'), 'T1-03 must include docs/qa/context.md');
  assert.ok(files.includes('docs/qa/test-export.md'), 'T1-03 must include docs/qa/test-export.md');

  const suiteRel = '.qa/suites/voucher-lifecycle.md';
  assert.ok(files.includes(suiteRel), `T1-03 must include ${suiteRel}`);

  const rubric = fs.readFileSync(path.join(dir, 'RUBRIC.md'), 'utf8');
  assertStandardRubricStructure(rubric, 'T1-03', ['qa-plan-tests', 'qa-design-tests']);
  for (const term of ['Anti-Bloat Cap', 'Pairwise', 'TestRail', 'Google Sheets', 'BOM', 'RFC 4180']) {
    assert.ok(rubric.includes(term), `T1-03 RUBRIC.md must reference "${term}"`);
  }

  // Copy fixture to an isolated temp workspace and run export-csv.mjs deterministically
  const ws = fs.mkdtempSync(path.join(os.tmpdir(), 't1-03-eval-'));
  try {
    fs.cpSync(dir, ws, { recursive: true });
    const suitePath = path.join(ws, suiteRel);

    const validateRes = spawnSync(
      process.execPath,
      [EXPORT_SCRIPT, '--root', ws, '--input', suitePath, '--validate-only'],
      { cwd: REPO_ROOT, encoding: 'utf8' }
    );
    assert.equal(validateRes.status, 0, validateRes.stderr + validateRes.stdout);

    // Run --preset all --single-row twice to verify deterministic bytes + both CSVs
    const export1 = spawnSync(
      process.execPath,
      [EXPORT_SCRIPT, '--root', ws, '--input', suitePath, '--preset', 'all', '--single-row'],
      { cwd: REPO_ROOT, encoding: 'utf8' }
    );
    assert.equal(export1.status, 0, export1.stderr + export1.stdout);

    const testrailCsvPath = path.join(ws, '.qa', 'exports', 'voucher-lifecycle-testrail.csv');
    const sheetsCsvPath = path.join(ws, '.qa', 'exports', 'voucher-lifecycle-sheets.csv');
    assert.ok(fs.existsSync(testrailCsvPath), 'Expected TestRail CSV export');
    assert.ok(fs.existsSync(sheetsCsvPath), 'Expected Google Sheets CSV export');

    const testrailBytes1 = fs.readFileSync(testrailCsvPath);
    const sheetsBytes1 = fs.readFileSync(sheetsCsvPath);

    // UTF-8 BOM + CRLF checks
    for (const buf of [testrailBytes1, sheetsBytes1]) {
      assert.deepEqual([...buf.subarray(0, 3)], [0xef, 0xbb, 0xbf], 'Expected UTF-8 BOM');
      assert.ok(buf.toString('utf8').includes('\r\n'), 'Expected CRLF line endings');
    }

    const testrailRows = parseRfc4180Csv(testrailBytes1.toString('utf8'));
    const sheetsRows = parseRfc4180Csv(sheetsBytes1.toString('utf8'));

    assert.equal(testrailRows[0][2], 'Template');
    assert.equal(testrailRows[1][2], 'Test Case (Text)');
    assert.equal(sheetsRows[0][0], 'ID');
    assert.equal(sheetsRows[0].length, 14);
    assert.equal(testrailRows.length, sheetsRows.length);
    assert.ok(testrailRows.length >= 9, 'Expected at least 8 active test cases + header');

    // Verify [Deprecated] case is excluded by default and Vietnamese + RFC 4180 quotes/newlines survive roundtrip
    const allTestRailText = testrailRows.flat().join('\n');
    assert.ok(!allTestRailText.includes('[Deprecated]'), 'Deprecated case must be skipped by default');
    assert.match(allTestRailText, /[àáạảãâầấậẩẫăằắặẳẵđêềếệểễôồốộổỗơờớợởỡưừứựửữ]/i, 'Expected Vietnamese text');
    assert.ok(testrailRows.some((r) => r.some((cell) => cell.includes('"') && cell.includes('\n'))));

    // Re-run and assert byte-for-byte determinism
    const export2 = spawnSync(
      process.execPath,
      [EXPORT_SCRIPT, '--root', ws, '--input', suitePath, '--preset', 'all', '--single-row'],
      { cwd: REPO_ROOT, encoding: 'utf8' }
    );
    assert.equal(export2.status, 0, export2.stderr + export2.stdout);
    assert.deepEqual(fs.readFileSync(testrailCsvPath), testrailBytes1);
    assert.deepEqual(fs.readFileSync(sheetsCsvPath), sheetsBytes1);

    // Also verify TestRail Multi-Row (--separate-steps) honors -> per-step override
    const multiOutPath = path.join(ws, '.qa', 'exports', 'voucher-lifecycle-steps.csv');
    const exportMulti = spawnSync(
      process.execPath,
      [EXPORT_SCRIPT, '--root', ws, '--input', suitePath, '--preset', 'testrail', '--separate-steps', '--output', multiOutPath],
      { cwd: REPO_ROOT, encoding: 'utf8' }
    );
    assert.equal(exportMulti.status, 0, exportMulti.stderr + exportMulti.stdout);
    const multiRows = parseRfc4180Csv(fs.readFileSync(multiOutPath, 'utf8'));
    assert.equal(multiRows[0][6], 'Steps (Step)');
    assert.equal(multiRows[1][2], 'Test Case (Steps)');
    assert.match(multiRows[1][7], /HTTP `201`/);
  } finally {
    fs.rmSync(ws, { recursive: true, force: true });
  }
});

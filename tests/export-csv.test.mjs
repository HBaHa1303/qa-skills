import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseRfc4180Csv } from './helpers/csv.mjs';
import { loadExportConfig } from '../skills/qa-design-tests/scripts/export-csv.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(__dirname, '..');
const EXPORT_SCRIPT = path.join(REPO_ROOT, 'skills', 'qa-design-tests', 'scripts', 'export-csv.mjs');
const TEMPLATE_EXPORT_CONFIG = path.join(
  REPO_ROOT,
  'skills',
  'setup-qa-skills',
  'templates',
  'test-export.md'
);

function makeTempWorkspace() {
  return fs.mkdtempSync(path.join(os.tmpdir(), 'qa-export-csv-'));
}

function runExporter(args, cwd = REPO_ROOT) {
  return spawnSync(process.execPath, [EXPORT_SCRIPT, ...args], {
    cwd,
    encoding: 'utf8',
  });
}

const VALID_SUITE_MD = `# Checkout Auth Suite

## Suite Metadata
- **Suite Name**: Checkout Authentication
- **Source Refs**: TICKET-42, AC-1.1, AC-1.2
- **Technique Summary**: EP/BVA, Auth/Authz, State Transition
- **Artifact Language**: en

## Section: Authentication & Session

### TC-AUTH-001: Reject expired JWT, and "quoted" token
- **Priority**: P0
- **Type**: Auth/Authz
- **Requirement Ref**: AC-1.1
- **Automation Candidate**: Yes
- **Preconditions**: User has an expired JWT from staging auth ("exp" < now).
- **Steps**:
  1. Send POST /api/checkout with Authorization header
  2. Inspect response payload and audit log
- **Expected Result**:
  - [UI/API] HTTP 401 with code "TOKEN_EXPIRED", no redirect to payment
  - [DB/State] No order record created in orders table
  - [Side-Effects] No payment charge or confirmation email emitted

### TC-AUTH-002: Đăng nhập thành công với tài khoản hợp lệ
- **Priority**: P1
- **Type**: Functional
- **Requirement Ref**: AC-1.2
- **Automation Candidate**: Existing
- **Preconditions**: Active user account exists in test DB.
- **Steps**:
  1. Navigate to /login -> Login form is visible
  2. Submit valid email and password
- **Expected Result**:
  - [UI/API] HTTP 200 and redirect to /dashboard
  - [DB/State] Session row persisted in sessions table

### TC-AUTH-003: Single-step health check
- **Priority**: P3
- **Type**: Smoke
- **Requirement Ref**: AC-1.3
- **Automation Candidate**: No
- **Preconditions**: Service is running.
- **Steps**:
  1. Send GET /health
- **Expected Result**:
  - [UI/API] HTTP 200 {"status":"ok"}
`;

test('CLI --help prints usage and exits 0', () => {
  const res = runExporter(['--help']);
  assert.equal(res.status, 0, res.stderr);
  assert.match(res.stdout, /Usage:/);
  assert.match(res.stdout, /--separate-steps/);
  assert.match(res.stdout, /--no-bom/);
});

test('missing input suite exits non-zero with clear diagnostic', () => {
  const ws = makeTempWorkspace();
  try {
    const res = runExporter(['--input', path.join(ws, 'missing.md')], ws);
    assert.notEqual(res.status, 0);
    assert.match(res.stderr + res.stdout, /not found|does not exist|no such/i);
  } finally {
    fs.rmSync(ws, { recursive: true, force: true });
  }
});

test('validates all 10 fields and reports 1-based line-numbered errors on invalid input', () => {
  const ws = makeTempWorkspace();
  try {
    const badSuitePath = path.join(ws, 'bad-suite.md');
    fs.writeFileSync(
      badSuitePath,
      [
        '# Bad Suite',
        '',
        '### TC-BAD-001: Missing section above',
        '- **Priority**: P9',
        '- **Type**: LoadTest',
        '- **Requirement Ref**: ',
        '- **Automation Candidate**: Maybe',
        '- **Preconditions**: Ready',
        '- **Steps**:',
        '  - Unnumbered step',
        '- **Expected Result**:',
        '',
        '## Section: Valid Section',
        '',
        '### TC-BAD-001: Duplicate ID',
        '- **Priority**: P0',
        '- **Type**: Functional',
        '- **Requirement Ref**: AC-2',
        '- **Automation Candidate**: Yes',
        '- **Preconditions**: Ready',
        '- **Steps**:',
        '  1. Do something',
        '- **Expected Result**:',
        '  - [UI/API] Done',
      ].join('\n'),
      'utf8'
    );

    const res = runExporter(['--input', badSuitePath, '--out-dir', path.join(ws, 'out')], ws);
    assert.notEqual(res.status, 0);
    const err = res.stderr + res.stdout;
    assert.match(err, /:3:.*section/i);
    assert.match(err, /:4:.*priority/i);
    assert.match(err, /:5:.*type/i);
    assert.match(err, /:6:.*requirement ref/i);
    assert.match(err, /:7:.*automation candidate/i);
    assert.match(err, /:9:.*steps/i);
    assert.match(err, /:11:.*expected result/i);
    assert.match(err, /:15:.*duplicate.*TC-BAD-001/i);
  } finally {
    fs.rmSync(ws, { recursive: true, force: true });
  }
});

test('rejects invalid TC ID format with line number', () => {
  const ws = makeTempWorkspace();
  try {
    const suitePath = path.join(ws, 'bad-id.md');
    fs.writeFileSync(
      suitePath,
      [
        '# Bad ID',
        '## Section: Core',
        '### TC-1: Bad ID format',
        '- **Priority**: P0',
        '- **Type**: Functional',
        '- **Requirement Ref**: AC-1',
        '- **Automation Candidate**: Yes',
        '- **Preconditions**: None',
        '- **Steps**:',
        '  1. Act',
        '- **Expected Result**:',
        '  - [UI/API] Ok',
      ].join('\n'),
      'utf8'
    );
    const res = runExporter(['--input', suitePath, '--out-dir', path.join(ws, 'out')], ws);
    assert.notEqual(res.status, 0);
    assert.match(res.stderr + res.stdout, /:3:.*TC-1/);
  } finally {
    fs.rmSync(ws, { recursive: true, force: true });
  }
});

test('exports TestRail Single-Row CSV with RFC 4180 quoting, internal newlines, CRLF, and UTF-8 BOM default', () => {
  const ws = makeTempWorkspace();
  try {
    const suitePath = path.join(ws, 'checkout.md');
    const outPath = path.join(ws, 'out', 'checkout-testrail.csv');
    fs.writeFileSync(suitePath, VALID_SUITE_MD, 'utf8');

    const res = runExporter(['--input', suitePath, '--output', outPath, '--preset', 'testrail'], ws);
    assert.equal(res.status, 0, res.stderr);

    const rawBytes = fs.readFileSync(outPath);
    assert.equal(rawBytes[0], 0xef);
    assert.equal(rawBytes[1], 0xbb);
    assert.equal(rawBytes[2], 0xbf);

    const rawText = rawBytes.toString('utf8');
    assert.ok(rawText.includes('\r\n'), 'CSV rows must use CRLF delimiters per RFC 4180');

    const rows = parseRfc4180Csv(rawText);
    assert.deepEqual(rows[0], [
      'Title',
      'Section',
      'Template',
      'Type',
      'Priority',
      'Preconditions',
      'Steps',
      'Expected Result',
      'References',
    ]);
    assert.equal(rows.length, 4);

    assert.equal(rows[1][0], 'TC-AUTH-001: Reject expired JWT, and "quoted" token');
    assert.equal(rows[1][1], 'Authentication & Session');
    assert.equal(rows[1][2], 'Test Case (Text)');
    assert.equal(rows[1][3], 'Auth/Authz');
    assert.equal(rows[1][4], 'P0');
    assert.equal(rows[1][6], '1. Send POST /api/checkout with Authorization header\n2. Inspect response payload and audit log');
    assert.match(rows[1][7], /^\[UI\/API\] HTTP 401 with code "TOKEN_EXPIRED"/);
    assert.match(rows[1][7], /\n\[DB\/State\] No order record created/);
    assert.equal(rows[1][8], 'AC-1.1');

    // Vietnamese text preserved cleanly
    assert.equal(rows[2][0], 'TC-AUTH-002: Đăng nhập thành công với tài khoản hợp lệ');
    assert.equal(rows[2][6], '1. Navigate to /login\n2. Submit valid email and password');
  } finally {
    fs.rmSync(ws, { recursive: true, force: true });
  }
});

test('supports --no-bom and --bom flags explicitly', () => {
  const ws = makeTempWorkspace();
  try {
    const suitePath = path.join(ws, 'checkout.md');
    const noBomPath = path.join(ws, 'no-bom.csv');
    const bomPath = path.join(ws, 'with-bom.csv');
    fs.writeFileSync(suitePath, VALID_SUITE_MD, 'utf8');

    const resNoBom = runExporter(
      ['--input', suitePath, '--output', noBomPath, '--preset', 'testrail', '--no-bom'],
      ws
    );
    assert.equal(resNoBom.status, 0, resNoBom.stderr);
    const noBomBuf = fs.readFileSync(noBomPath);
    assert.notEqual(noBomBuf.subarray(0, 3).toString('hex'), 'efbbbf');

    const resBom = runExporter(
      ['--input', suitePath, '--output', bomPath, '--preset', 'testrail', '--bom'],
      ws
    );
    assert.equal(resBom.status, 0, resBom.stderr);
    const bomBuf = fs.readFileSync(bomPath);
    assert.equal(bomBuf.subarray(0, 3).toString('hex'), 'efbbbf');
  } finally {
    fs.rmSync(ws, { recursive: true, force: true });
  }
});

test('exports TestRail Multi-Row (Separate Steps) honoring -> overrides and final-step oracle fallback', () => {
  const ws = makeTempWorkspace();
  try {
    const suitePath = path.join(ws, 'checkout.md');
    const outPath = path.join(ws, 'checkout-steps.csv');
    fs.writeFileSync(suitePath, VALID_SUITE_MD, 'utf8');

    const res = runExporter(
      ['--input', suitePath, '--output', outPath, '--preset', 'testrail', '--separate-steps'],
      ws
    );
    assert.equal(res.status, 0, res.stderr);

    const rows = parseRfc4180Csv(fs.readFileSync(outPath, 'utf8'));
    assert.deepEqual(rows[0], [
      'Title',
      'Section',
      'Template',
      'Type',
      'Priority',
      'Preconditions',
      'Steps (Step)',
      'Steps (Expected Result)',
      'References',
    ]);
    // 2 steps + 2 steps + 1 step = 5 data rows + 1 header = 6 rows
    assert.equal(rows.length, 6);

    // TC-AUTH-001 step 1 (no -> override => blank intermediate expected)
    assert.equal(rows[1][0], 'TC-AUTH-001: Reject expired JWT, and "quoted" token');
    assert.equal(rows[1][2], 'Test Case (Steps)');
    assert.equal(rows[1][6], 'Send POST /api/checkout with Authorization header');
    assert.equal(rows[1][7], '');
    assert.equal(rows[1][8], 'AC-1.1');

    // TC-AUTH-001 step 2 (final step => case-level multi-layer Expected Result, blank metadata)
    assert.equal(rows[2][0], '');
    assert.equal(rows[2][2], '');
    assert.equal(rows[2][6], 'Inspect response payload and audit log');
    assert.match(rows[2][7], /\[UI\/API\]/);
    assert.match(rows[2][7], /\[DB\/State\]/);
    assert.equal(rows[2][8], '');

    // TC-AUTH-002 step 1 (explicit -> override)
    assert.equal(rows[3][0], 'TC-AUTH-002: Đăng nhập thành công với tài khoản hợp lệ');
    assert.equal(rows[3][6], 'Navigate to /login');
    assert.equal(rows[3][7], 'Login form is visible');

    // TC-AUTH-002 step 2 (final step)
    assert.equal(rows[4][0], '');
    assert.equal(rows[4][6], 'Submit valid email and password');
    assert.match(rows[4][7], /HTTP 200 and redirect to \/dashboard/);

    // TC-AUTH-003 (1-step case => metadata + step + case oracle on single row)
    assert.equal(rows[5][0], 'TC-AUTH-003: Single-step health check');
    assert.equal(rows[5][6], 'Send GET /health');
    assert.match(rows[5][7], /HTTP 200/);
  } finally {
    fs.rmSync(ws, { recursive: true, force: true });
  }
});

test('exports Google Sheets CSV with 14 canonical columns and blank execution fields', () => {
  const ws = makeTempWorkspace();
  try {
    const suitePath = path.join(ws, 'checkout.md');
    const outPath = path.join(ws, 'checkout-sheets.csv');
    fs.writeFileSync(suitePath, VALID_SUITE_MD, 'utf8');

    const res = runExporter(['--input', suitePath, '--output', outPath, '--preset', 'sheets'], ws);
    assert.equal(res.status, 0, res.stderr);

    const rows = parseRfc4180Csv(fs.readFileSync(outPath, 'utf8'));
    assert.deepEqual(rows[0], [
      'ID',
      'Section',
      'Title',
      'Type',
      'Priority',
      'Requirement Ref',
      'Preconditions',
      'Steps',
      'Expected Result',
      'Automation Candidate',
      'Status',
      'Actual Result',
      'Bug Link',
      'Notes',
    ]);
    assert.equal(rows.length, 4);
    assert.equal(rows[1][0], 'TC-AUTH-001');
    assert.equal(rows[1][1], 'Authentication & Session');
    assert.equal(rows[1][2], 'Reject expired JWT, and "quoted" token');
    assert.equal(rows[1][3], 'Auth/Authz');
    assert.equal(rows[1][4], 'P0');
    assert.equal(rows[1][5], 'AC-1.1');
    assert.equal(rows[1][9], 'Yes');
    assert.deepEqual(rows[1].slice(10), ['', '', '', '']);
  } finally {
    fs.rmSync(ws, { recursive: true, force: true });
  }
});

test('reads docs/qa/test-export.md preset/mode automatically in workspace and skips [Deprecated] by default', () => {
  const ws = makeTempWorkspace();
  try {
    fs.mkdirSync(path.join(ws, 'docs', 'qa'), { recursive: true });
    fs.mkdirSync(path.join(ws, '.qa', 'suites'), { recursive: true });

    fs.writeFileSync(
      path.join(ws, 'docs', 'qa', 'test-export.md'),
      [
        '# Test Suite & Export Contract',
        '- **Working Source of Truth (Markdown Suites):** `.qa/suites/`',
        '- **CSV Export Directory:** `.qa/exports/`',
        '- **Default CSV Preset:** `TestRail Multi-Row`',
        '- **TestRail Template Mode:** `Multi-Row (Separate Steps)`',
      ].join('\n'),
      'utf8'
    );

    const suiteWithDeprecated = `${VALID_SUITE_MD}\n### [Deprecated] TC-AUTH-004: Legacy basic auth\n- **Priority**: P2\n- **Type**: Regression\n- **Requirement Ref**: AC-0\n- **Automation Candidate**: No\n- **Preconditions**: None\n- **Steps**:\n  1. Send basic auth\n- **Expected Result**:\n  - [UI/API] HTTP 200\n`;
    fs.writeFileSync(path.join(ws, '.qa', 'suites', 'auth.md'), suiteWithDeprecated, 'utf8');

    const res = runExporter(['--root', ws], ws);
    assert.equal(res.status, 0, res.stderr);

    const exportedPath = path.join(ws, '.qa', 'exports', 'auth-testrail.csv');
    assert.ok(fs.existsSync(exportedPath), 'Expected .qa/exports/auth-testrail.csv to be created');

    const rows = parseRfc4180Csv(fs.readFileSync(exportedPath, 'utf8'));
    assert.equal(rows[0][6], 'Steps (Step)');
    assert.equal(rows.length, 6); // Deprecated TC-AUTH-004 skipped by default

    const resInclude = runExporter(['--root', ws, '--include-deprecated'], ws);
    assert.equal(resInclude.status, 0, resInclude.stderr);
    const rowsInclude = parseRfc4180Csv(fs.readFileSync(exportedPath, 'utf8'));
    assert.equal(rowsInclude.length, 7);

    // Deterministic output check
    const firstBytes = fs.readFileSync(exportedPath);
    const resAgain = runExporter(['--root', ws, '--include-deprecated'], ws);
    assert.equal(resAgain.status, 0, resAgain.stderr);
    assert.deepEqual(fs.readFileSync(exportedPath), firstBytes);
  } finally {
    fs.rmSync(ws, { recursive: true, force: true });
  }
});

test('--preset all writes both testrail and sheets CSVs and rejects ambiguous --output', () => {
  const ws = makeTempWorkspace();
  try {
    const suitePath = path.join(ws, 'suite.md');
    const outDir = path.join(ws, 'exports');
    fs.writeFileSync(suitePath, VALID_SUITE_MD, 'utf8');

    const badRes = runExporter(
      ['--input', suitePath, '--output', path.join(outDir, 'single.csv'), '--preset', 'all'],
      ws
    );
    assert.notEqual(badRes.status, 0);
    assert.match(badRes.stderr + badRes.stdout, /--output cannot be used with --preset all/i);

    const okRes = runExporter(
      ['--input', suitePath, '--out-dir', outDir, '--preset', 'all'],
      ws
    );
    assert.equal(okRes.status, 0, okRes.stderr);
    assert.ok(fs.existsSync(path.join(outDir, 'suite-testrail.csv')));
    assert.ok(fs.existsSync(path.join(outDir, 'suite-sheets.csv')));
  } finally {
    fs.rmSync(ws, { recursive: true, force: true });
  }
});

test('loadExportConfig parses setup-qa-skills template cleanly without mangled paths', () => {
  const cfg = loadExportConfig(TEMPLATE_EXPORT_CONFIG);
  assert.equal(cfg.suitesDir, '.qa/suites/');
  assert.equal(cfg.exportsDir, '.qa/exports/');
  assert.equal(cfg.preset, 'testrail');
  assert.equal(cfg.separateSteps, false);
});

test('loadExportConfig preserves TestRail Multi-Row preset and ignores parenthetical mode help text', () => {
  const ws = makeTempWorkspace();
  try {
    const cfgMultiPath = path.join(ws, 'multi.md');
    fs.writeFileSync(
      cfgMultiPath,
      [
        '# Test Suite & Export Contract',
        '- **Default Suites Dir:** `.qa/custom-suites/` (e.g., `.qa/custom-suites/<slug>.md`)',
        '- **Default Exports Dir:** `.qa/custom-exports/` (e.g., `.qa/custom-exports/<slug>.csv`)',
        '- **Default CSV Preset:** `TestRail Multi-Row`',
        '- **TestRail Template Mode:** Single-Row (Text) (optional multi-row / Separate Steps toggle)',
      ].join('\n'),
      'utf8'
    );
    const multiCfg = loadExportConfig(cfgMultiPath);
    assert.equal(multiCfg.suitesDir, '.qa/custom-suites/');
    assert.equal(multiCfg.exportsDir, '.qa/custom-exports/');
    assert.equal(multiCfg.preset, 'testrail');
    assert.equal(multiCfg.separateSteps, true);

    const cfgSingleHelpPath = path.join(ws, 'single-help.md');
    fs.writeFileSync(
      cfgSingleHelpPath,
      [
        '# Test Suite & Export Contract',
        '- **Default CSV Preset:** `TestRail`',
        '- **TestRail Template Mode:** `Single-Row (optional multi-row / Separate Steps toggle)`',
      ].join('\n'),
      'utf8'
    );
    const singleCfg = loadExportConfig(cfgSingleHelpPath);
    assert.equal(singleCfg.preset, 'testrail');
    assert.equal(singleCfg.separateSteps, false);
  } finally {
    fs.rmSync(ws, { recursive: true, force: true });
  }
});

test('exports TestRail Multi-Row CSV honoring -> override on a wrapped step continuation line', () => {
  const ws = makeTempWorkspace();
  try {
    const suitePath = path.join(ws, 'multiline-arrow.md');
    const outPath = path.join(ws, 'multiline-arrow.csv');
    fs.writeFileSync(
      suitePath,
      [
        '# Multiline Step Suite',
        '## Section: Validation',
        '### TC-VAL-001: Reject oversized payload',
        '- **Priority**: P1',
        '- **Type**: Boundary',
        '- **Requirement Ref**: AC-4.1',
        '- **Automation Candidate**: Yes',
        '- **Preconditions**: Authenticated client.',
        '- **Steps**:',
        '  1. Submit long payload',
        '     -> Returns 400 validation error',
        '  2. Verify no record persisted',
        '- **Expected Result**:',
        '  - [DB/State] Zero rows inserted',
      ].join('\n'),
      'utf8'
    );

    const res = runExporter(
      ['--input', suitePath, '--output', outPath, '--preset', 'testrail', '--separate-steps'],
      ws
    );
    assert.equal(res.status, 0, res.stderr);

    const rows = parseRfc4180Csv(fs.readFileSync(outPath, 'utf8'));
    assert.equal(rows.length, 3);
    assert.equal(rows[1][6], 'Submit long payload');
    assert.equal(rows[1][7], 'Returns 400 validation error');
    assert.equal(rows[2][6], 'Verify no record persisted');
    assert.equal(rows[2][7], '[DB/State] Zero rows inserted');
  } finally {
    fs.rmSync(ws, { recursive: true, force: true });
  }
});

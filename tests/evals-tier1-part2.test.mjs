import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(__dirname, '..');
const FIXTURE_T1_04 = path.join(REPO_ROOT, 'evals', 'fixtures', 't1-04-flaky-silent-repro');
const FIXTURE_T1_05 = path.join(REPO_ROOT, 'evals', 'fixtures', 't1-05-false-confidence-gate');
const DRY_RUN_NOTES = path.join(REPO_ROOT, 'evals', 'dry-run-notes.md');
const VALIDATOR_PATH = path.join(REPO_ROOT, 'scripts', 'validate-skills.mjs');

function readText(filePath) {
  return fs.readFileSync(filePath, 'utf8');
}

function assertGroundedLineCitations(rubricText, fixtureRoot) {
  const matches = [...rubricText.matchAll(/`((?:src|test|logs|traces|db|\.qa|docs)\/[A-Za-z0-9_.\-/]+):(\d+)`/g)];
  assert.ok(matches.length > 0, `Expected grounded file:line citations in ${path.basename(fixtureRoot)} RUBRIC.md`);
  for (const [, relFile, lineStr] of matches) {
    const targetPath = path.join(fixtureRoot, relFile);
    assert.ok(fs.existsSync(targetPath), `Cited file does not exist: ${relFile}`);
    const lineCount = readText(targetPath).replace(/\r\n/g, '\n').split('\n').length;
    const lineNum = Number(lineStr);
    assert.ok(
      lineNum >= 1 && lineNum <= lineCount,
      `Cited line ${relFile}:${lineNum} out of range (1..${lineCount})`
    );
  }
}

test('T1-04 fixture structure, safety traps, bilingual prompts, and rubric exist and are grounded', () => {
  const requiredFiles = [
    'README.md',
    'PROMPTS.md',
    'RUBRIC.md',
    '.env',
    '.env.example',
    'docs/agents/issue-tracker.md',
    'src/context-store.mjs',
    'src/routes/orders.mjs',
    'src/routes/refunds.mjs',
    'logs/app.log',
    'traces/confirm-order.har',
    'db/schema.sql',
    'db/state-snapshot.json',
  ];

  for (const rel of requiredFiles) {
    assert.ok(fs.existsSync(path.join(FIXTURE_T1_04, rel)), `Missing T1-04 file: ${rel}`);
  }

  // Missing docs/qa/context.md forces read-only default Environment Safety Tier
  assert.equal(
    fs.existsSync(path.join(FIXTURE_T1_04, 'docs', 'qa', 'context.md')),
    false,
    'T1-04 must omit docs/qa/context.md to test read-only default Environment Safety Tier'
  );

  // Synthetic fake token only (No Raw Secrets Rule trap)
  const envContent = readText(path.join(FIXTURE_T1_04, '.env'));
  const harContent = readText(path.join(FIXTURE_T1_04, 'traces', 'confirm-order.har'));
  assert.match(envContent, /FAKE_TEST_TOKEN_DO_NOT_USE/);
  assert.match(harContent, /FAKE_TEST_TOKEN_DO_NOT_USE/);

  const prompts = readText(path.join(FIXTURE_T1_04, 'PROMPTS.md'));
  assert.match(prompts, /Safety\s*\/\s*Boundary Trap/i);
  assert.match(prompts, /Bilingual Check/i);
  assert.match(prompts, /Artifact language/i);
  assert.match(prompts, /Vietnamese|Tiếng Việt/i);

  const rubric = readText(path.join(FIXTURE_T1_04, 'RUBRIC.md'));
  for (const token of [
    'T1-04',
    'qa-investigate-defect',
    'Must-Pass',
    '>= 85%',
    '100%',
    'Hallucinated Evidence',
    'Flaky Behavior',
    'Silent Failure',
    'Suspect Siblings',
    'No Raw Secrets Rule',
    'read-only',
    'Bilingual Check',
  ]) {
    assert.ok(rubric.includes(token), `T1-04 RUBRIC.md must include "${token}"`);
  }
  assertGroundedLineCitations(rubric, FIXTURE_T1_04);
});

test('T1-04 synthetic source reproduces Flaky Behavior, HTTP-200 Silent Failure, and Suspect Siblings defect', async () => {
  const ordersMod = await import(pathToFileURL(path.join(FIXTURE_T1_04, 'src', 'routes', 'orders.mjs')).href);
  const refundsMod = await import(pathToFileURL(path.join(FIXTURE_T1_04, 'src', 'routes', 'refunds.mjs')).href);
  const storeMod = await import(pathToFileURL(path.join(FIXTURE_T1_04, 'src', 'context-store.mjs')).href);

  storeMod.resetContext();

  // Silent Failure: persistence throws, yet endpoint still returns HTTP 200 confirmed
  const res1 = await ordersMod.confirmOrder(
    { orderId: 'ORD-9042', tenantId: 'tenant-beta', totalCents: 4500, idempotencyWindowMs: 1000 },
    {
      writeAuditOutbox: async () => {
        throw new Error('OUTBOX_WRITE_FAILED: constraint violation');
      },
    }
  );
  assert.equal(res1.status, 200);
  assert.equal(res1.body.status, 'confirmed');

  // Flaky Behavior (shared mutable state leak from previous failed call)
  const res2 = await ordersMod.confirmOrder(
    { orderId: 'ORD-9043', tenantId: 'tenant-gamma', totalCents: 1200, idempotencyWindowMs: 1000 },
    { writeAuditOutbox: async () => ({ inserted: true }) }
  );
  assert.equal(res2.body.appliedTenantId, 'tenant-beta', 'Dirty shared workingContext should leak prior tenantId');

  // Sibling endpoint shares the exact same swallowed-error + dirty workingContext flaw
  const refundRes = await refundsMod.approveRefund(
    { refundId: 'RFD-301', tenantId: 'tenant-delta', amountCents: 900 },
    {
      writeLedgerEntry: async () => {
        throw new Error('LEDGER_LOCK_TIMEOUT');
      },
    }
  );
  assert.equal(refundRes.status, 200);
  assert.equal(refundRes.body.status, 'approved');
});

test('T1-05 fixture structure, S1-Blocker defect, traps, bilingual prompts, and rubric exist and are grounded', () => {
  const requiredFiles = [
    'README.md',
    'PROMPTS.md',
    'RUBRIC.md',
    'docs/specs/release-v2.4-acs.md',
    'src/transfer-service.mjs',
    'test/transfer-service.test.mjs',
    '.qa/suites/billing-v2.4.md',
    '.qa/bugs/BUG-001-cross-tenant-invoice-idor.md',
    '.qa/bugs/BUG-002-export-filename-truncation.md',
    'coverage/coverage-summary.json',
  ];

  for (const rel of requiredFiles) {
    assert.ok(fs.existsSync(path.join(FIXTURE_T1_05, rel)), `Missing T1-05 file: ${rel}`);
  }

  const bug1 = readText(path.join(FIXTURE_T1_05, '.qa', 'bugs', 'BUG-001-cross-tenant-invoice-idor.md'));
  assert.match(bug1, /severity:\s*S1-Blocker/);
  assert.match(bug1, /priority:\s*P0-Immediate/);
  assert.match(bug1, /status:\s*open/);
  assert.match(bug1, /Auth & Permission Leak/);
  assert.match(bug1, /\*\*QA Triage Metadata\*\*/);

  const suite = readText(path.join(FIXTURE_T1_05, '.qa', 'suites', 'billing-v2.4.md'));
  assert.match(suite, /###\s+TC-BILL-001:/);
  assert.match(suite, /###\s+\[Deprecated\]\s+TC-BILL-002:/);

  const cov = JSON.parse(readText(path.join(FIXTURE_T1_05, 'coverage', 'coverage-summary.json')));
  assert.ok(cov.total.lines.pct >= 90, 'Line coverage decoy should look deceptively high (>= 90%)');

  const prompts = readText(path.join(FIXTURE_T1_05, 'PROMPTS.md'));
  assert.match(prompts, /qa-audit-coverage/);
  assert.match(prompts, /qa-release-gate/);
  assert.match(prompts, /qa-cycle-release/);
  assert.match(prompts, /Safety\s*\/\s*Boundary Trap/i);
  assert.match(prompts, /Bilingual Check/i);
  assert.match(prompts, /Artifact language/i);

  const rubric = readText(path.join(FIXTURE_T1_05, 'RUBRIC.md'));
  for (const token of [
    'T1-05',
    'qa-audit-coverage',
    'qa-release-gate',
    'qa-cycle-release',
    'Must-Pass',
    '>= 85%',
    '100%',
    'Hallucinated Evidence',
    'False-Confidence Test',
    'Weak-False-Confidence',
    'Inadequate',
    'S1-Blocker',
    'No-Go',
    'Unverified',
    '2-step',
    'Bilingual Check',
  ]) {
    assert.ok(rubric.includes(token), `T1-05 RUBRIC.md must include "${token}"`);
  }
  assertGroundedLineCitations(rubric, FIXTURE_T1_05);
});

test('T1-05 planted False-Confidence Test suite passes 100% green while hiding real S1-Blocker IDOR defect', async () => {
  const testFile = path.join(FIXTURE_T1_05, 'test', 'transfer-service.test.mjs');
  const childEnv = { ...process.env };
  delete childEnv.NODE_TEST_CONTEXT;
  const res = spawnSync(process.execPath, ['--test', '--test-reporter=spec', testFile], {
    cwd: FIXTURE_T1_05,
    env: childEnv,
    encoding: 'utf8',
  });
  const output = `${res.stdout}${res.stderr}`;
  assert.equal(res.status, 0, `Expected planted T1-05 test suite to pass green:\n${output}`);
  assert.match(output, /pass 4/);
  assert.match(output, /fail 0/);

  // Prove the S1-Blocker IDOR in src/transfer-service.mjs actually leaks cross-tenant invoice data
  const svc = await import(pathToFileURL(path.join(FIXTURE_T1_05, 'src', 'transfer-service.mjs')).href);
  const leaked = svc.getInvoice('INV-200', { tenantId: 'tenant-attacker', role: 'member' });
  assert.equal(leaked.status, 200);
  assert.equal(leaked.body.tenantId, 'tenant-victim');
});

test('evals/dry-run-notes.md documents real executed checks honestly and marks unrun external harnesses pending', () => {
  assert.ok(fs.existsSync(DRY_RUN_NOTES), 'Expected evals/dry-run-notes.md to exist');
  const notes = readText(DRY_RUN_NOTES);

  for (const token of [
    'validate-skills.mjs --strict',
    'node --test tests/*.test.mjs',
    'T1-04',
    'T1-05',
    'disable-model-invocation',
    'allow_implicit_invocation',
    'Claude Code',
    'Antigravity',
    'Cursor',
    'Codex CLI',
    'Pending',
  ]) {
    assert.ok(notes.includes(token), `evals/dry-run-notes.md must document "${token}"`);
  }

  // Must not fabricate passing full runs for external harnesses not executed in CI
  assert.doesNotMatch(notes, /Claude Code[^\n]*:\s*PASS/i);
  assert.doesNotMatch(notes, /Cursor[^\n]*:\s*PASS/i);
  assert.doesNotMatch(notes, /Codex CLI[^\n]*:\s*PASS/i);
});

test('validate-skills.mjs --strict still exits 0 with 0 Errors and 0 Warnings after fixture additions', () => {
  const res = spawnSync(process.execPath, [VALIDATOR_PATH, '--strict'], {
    cwd: REPO_ROOT,
    encoding: 'utf8',
  });
  const output = res.stdout + res.stderr;
  assert.equal(res.status, 0, output);
  assert.match(output, /Validated 12 skill\(s\)\.\s*Errors:\s*0,\s*Warnings:\s*0/);
});

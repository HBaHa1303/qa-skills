#!/usr/bin/env node

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const VALID_PRIORITIES = new Set(['P0', 'P1', 'P2', 'P3']);
const VALID_TYPES = new Set([
  'Functional',
  'Boundary',
  'Negative',
  'State',
  'Auth/Authz',
  'Regression',
  'Smoke',
]);
const VALID_AUTOMATION = new Set(['Yes', 'No', 'Existing']);
const TC_ID_RE = /^TC-[A-Z0-9]+(?:[-_][A-Z0-9]+)*-\d{3,}$/;

const TESTRAIL_SINGLE_HEADERS = [
  'Title',
  'Section',
  'Template',
  'Type',
  'Priority',
  'Preconditions',
  'Steps',
  'Expected Result',
  'References',
];

const TESTRAIL_MULTI_HEADERS = [
  'Title',
  'Section',
  'Template',
  'Type',
  'Priority',
  'Preconditions',
  'Steps (Step)',
  'Steps (Expected Result)',
  'References',
];

const SHEETS_HEADERS = [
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
];

function stripBomAndNormalize(text) {
  const withoutBom = text.startsWith('\uFEFF') ? text.slice(1) : text;
  return withoutBom.replace(/\r\n/g, '\n');
}

function escapeCsvCell(value) {
  const str = value == null ? '' : String(value);
  if (/[",\r\n]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function serializeRfc4180Csv(rows, { bom = true } = {}) {
  const body = rows
    .map((row) => row.map((cell) => escapeCsvCell(cell)).join(','))
    .join('\r\n');
  const withTrailingNewline = `${body}\r\n`;
  return bom ? `\uFEFF${withTrailingNewline}` : withTrailingNewline;
}

function extractBulletValue(value) {
  const trimmed = value.trim();
  const backtickMatch = /^`([^`]+)`/.exec(trimmed);
  const cleaned = backtickMatch
    ? backtickMatch[1].trim()
    : trimmed.replace(/\s*\(e\.g\.,[\s\S]*$/i, '').trim();
  if (!cleaned || isPlaceholderValue(cleaned)) return null;
  return cleaned;
}

function isPlaceholderValue(value) {
  return /^<[^>]+>$/.test(value);
}

/**
 * Load optional defaults from docs/qa/test-export.md if present.
 */
export function loadExportConfig(configPath) {
  const defaults = {
    suitesDir: '.qa/suites',
    exportsDir: '.qa/exports',
    preset: 'testrail',
    separateSteps: false,
  };
  if (!configPath || !fs.existsSync(configPath) || !fs.statSync(configPath).isFile()) {
    return defaults;
  }

  const content = stripBomAndNormalize(fs.readFileSync(configPath, 'utf8'));
  const readBulletValue = (labelRe) => {
    const match = content.match(labelRe);
    if (!match) return null;
    return extractBulletValue(match[1]);
  };

  const suitesDir = readBulletValue(
    /^\s*-\s+\*\*(?:Working Source of Truth[^*]*|Default Suites Dir:?)\*\*:?\s*(.+)$/im
  );
  if (suitesDir) defaults.suitesDir = suitesDir;

  const exportsDir = readBulletValue(
    /^\s*-\s+\*\*(?:CSV Export Directory:?|Default Exports Dir:?)\*\*:?\s*(.+)$/im
  );
  if (exportsDir) defaults.exportsDir = exportsDir;

  let explicitMultiRowPreset = false;
  const presetVal = readBulletValue(/^\s*-\s+\*\*Default CSV Preset:?\*\*:?\s*(.+)$/im);
  if (presetVal) {
    if (/sheets/i.test(presetVal)) {
      defaults.preset = 'sheets';
    } else if (/multi-row|separate\s+steps/i.test(presetVal)) {
      defaults.preset = 'testrail';
      defaults.separateSteps = true;
      explicitMultiRowPreset = true;
    } else if (/testrail/i.test(presetVal)) {
      defaults.preset = 'testrail';
      defaults.separateSteps = false;
    }
  }

  const modeVal = readBulletValue(/^\s*-\s+\*\*TestRail Template Mode:?\*\*:?\s*(.+)$/im);
  if (modeVal && !explicitMultiRowPreset) {
    const activeMode = modeVal.replace(/\([^)]*\)/g, ' ').trim();
    if (/multi-row|separate\s+steps/i.test(activeMode)) {
      defaults.separateSteps = true;
    } else if (/single-row|text/i.test(activeMode)) {
      defaults.separateSteps = false;
    }
  }

  return defaults;
}

const FIELD_ALIASES = new Map([
  ['priority', 'priority'],
  ['type', 'type'],
  ['requirement ref', 'requirement_ref'],
  ['requirement_ref', 'requirement_ref'],
  ['references', 'requirement_ref'],
  ['automation candidate', 'automation_candidate'],
  ['automation_candidate', 'automation_candidate'],
  ['preconditions', 'preconditions'],
  ['precondition', 'preconditions'],
  ['steps', 'steps'],
  ['expected result', 'expected_result'],
  ['expected_result', 'expected_result'],
  ['section', 'section'],
]);

function normalizeFieldKey(rawKey) {
  return rawKey.trim().replace(/:$/, '').trim().toLowerCase();
}

function parseSteps(rawLines, card, fileLabel, errors) {
  const steps = [];
  for (const entry of rawLines) {
    const trimmed = entry.text.trim();
    if (!trimmed) continue;
    const stepMatch = /^(\d+)[.)]\s+([\s\S]+)$/.exec(trimmed);
    if (stepMatch) {
      const body = stepMatch[2].trim();
      const arrowMatch = /^([\s\S]+?)\s+->\s+(.+)$/.exec(body);
      if (arrowMatch) {
        steps.push({
          number: Number(stepMatch[1]),
          text: arrowMatch[1].trim(),
          expected: arrowMatch[2].trim(),
          line: entry.line,
        });
      } else {
        steps.push({
          number: Number(stepMatch[1]),
          text: body,
          expected: null,
          line: entry.line,
        });
      }
    } else if (/^[-*]\s+/.test(trimmed)) {
      errors.push(
        `${fileLabel}:${card.fieldLines.steps ?? card.line}: Steps must be numbered (found unnumbered item "${trimmed}")`
      );
    } else if (steps.length > 0) {
      const prev = steps[steps.length - 1];
      if (prev.expected !== null) {
        prev.expected = `${prev.expected}\n${trimmed}`;
      } else {
        const leadingArrowMatch = /^->\s+(.+)$/.exec(trimmed);
        const inlineArrowMatch = /^([\s\S]+?)\s+->\s+(.+)$/.exec(trimmed);
        if (leadingArrowMatch) {
          prev.expected = leadingArrowMatch[1].trim();
        } else if (inlineArrowMatch) {
          prev.text = `${prev.text}\n${inlineArrowMatch[1].trim()}`;
          prev.expected = inlineArrowMatch[2].trim();
        } else {
          prev.text = `${prev.text}\n${trimmed}`;
        }
      }
    } else {
      errors.push(
        `${fileLabel}:${entry.line}: Steps must start with a numbered step (e.g. "1. ...")`
      );
    }
  }
  return steps;
}

function finalizeCardBlock(card, blockKey, rawLines, errors, fileLabel) {
  if (!blockKey) return;

  if (blockKey === 'preconditions') {
    const cleaned = rawLines
      .map((entry) => entry.text.trim().replace(/^[-*]\s+/, ''))
      .filter(Boolean)
      .join('\n');
    card.preconditions = cleaned;
    return;
  }

  if (blockKey === 'expected_result') {
    const cleaned = rawLines
      .map((entry) => entry.text.trim().replace(/^[-*]\s+/, ''))
      .filter(Boolean)
      .join('\n');
    card.expected_result = cleaned;
    return;
  }

  if (blockKey === 'steps') {
    card.steps = parseSteps(rawLines, card, fileLabel, errors);
  }
}

function parseCardHeading(headingText) {
  let text = headingText.trim();
  let deprecated = false;

  if (/^\[Deprecated\]\s*/i.test(text)) {
    deprecated = true;
    text = text.replace(/^\[Deprecated\]\s*/i, '').trim();
  }

  const colonIdx = text.indexOf(':');
  if (colonIdx === -1) {
    return { id: text.trim(), title: '', deprecated };
  }

  const id = text.slice(0, colonIdx).trim();
  let title = text.slice(colonIdx + 1).trim();
  if (/^\[Deprecated\]\s*/i.test(title)) {
    deprecated = true;
    title = title.replace(/^\[Deprecated\]\s*/i, '').trim();
  }
  return { id, title, deprecated };
}

function validateCard(card, seenIds, fileLabel, errors) {
  if (!card.id || !TC_ID_RE.test(card.id)) {
    errors.push(
      `${fileLabel}:${card.line}: Invalid test case ID "${card.id || '<missing>'}" (expected TC-<AREA>-NNN)`
    );
  } else if (seenIds.has(card.id)) {
    errors.push(
      `${fileLabel}:${card.line}: Duplicate test case ID "${card.id}" (first defined at line ${seenIds.get(card.id)})`
    );
  } else {
    seenIds.set(card.id, card.line);
  }

  const idLabel = card.id || `line ${card.line}`;
  if (!card.title) {
    errors.push(`${fileLabel}:${card.line}: Missing test case Title for ${idLabel}`);
  }
  if (!card.section) {
    errors.push(
      `${fileLabel}:${card.line}: Missing Section for ${idLabel} (declare "## Section: <Name>" above card)`
    );
  }

  const priorityLine = card.fieldLines.priority ?? card.line;
  if (!card.priority) {
    errors.push(`${fileLabel}:${priorityLine}: Missing required field "Priority" for ${idLabel}`);
  } else if (!VALID_PRIORITIES.has(card.priority)) {
    errors.push(
      `${fileLabel}:${priorityLine}: Invalid Priority "${card.priority}" for ${idLabel} (expected P0, P1, P2, or P3)`
    );
  }

  const typeLine = card.fieldLines.type ?? card.line;
  if (!card.type) {
    errors.push(`${fileLabel}:${typeLine}: Missing required field "Type" for ${idLabel}`);
  } else if (!VALID_TYPES.has(card.type)) {
    errors.push(
      `${fileLabel}:${typeLine}: Invalid Type "${card.type}" for ${idLabel} (expected ${[...VALID_TYPES].join(', ')})`
    );
  }

  const reqLine = card.fieldLines.requirement_ref ?? card.line;
  if (!card.requirement_ref) {
    errors.push(
      `${fileLabel}:${reqLine}: Missing required field "Requirement Ref" for ${idLabel}`
    );
  }

  const autoLine = card.fieldLines.automation_candidate ?? card.line;
  if (!card.automation_candidate) {
    errors.push(
      `${fileLabel}:${autoLine}: Missing required field "Automation Candidate" for ${idLabel}`
    );
  } else if (!VALID_AUTOMATION.has(card.automation_candidate)) {
    errors.push(
      `${fileLabel}:${autoLine}: Invalid Automation Candidate "${card.automation_candidate}" for ${idLabel} (expected Yes, No, or Existing)`
    );
  }

  const preLine = card.fieldLines.preconditions ?? card.line;
  if (!card.preconditions) {
    errors.push(
      `${fileLabel}:${preLine}: Missing required field "Preconditions" for ${idLabel}`
    );
  }

  const stepsLine = card.fieldLines.steps ?? card.line;
  if (!card.steps || card.steps.length === 0) {
    errors.push(`${fileLabel}:${stepsLine}: Missing numbered "Steps" for ${idLabel}`);
  }

  const expectedLine = card.fieldLines.expected_result ?? card.line;
  if (!card.expected_result) {
    errors.push(
      `${fileLabel}:${expectedLine}: Missing required field "Expected Result" for ${idLabel}`
    );
  }
}

/**
 * Parse and validate a Markdown test suite file into canonical 10-field test cases.
 */
export function parseAndValidateSuite(rawContent, fileLabel) {
  const lines = stripBomAndNormalize(rawContent).split('\n');
  const errors = [];
  const cases = [];
  const seenIds = new Map();

  let currentSection = '';
  let inSuiteMetadata = false;
  let currentCard = null;
  let activeBlockKey = null;
  let activeBlockLines = [];

  const flushCard = () => {
    if (!currentCard) return;
    finalizeCardBlock(currentCard, activeBlockKey, activeBlockLines, errors, fileLabel);
    activeBlockKey = null;
    activeBlockLines = [];
    validateCard(currentCard, seenIds, fileLabel, errors);
    cases.push(currentCard);
    currentCard = null;
  };

  for (let i = 0; i < lines.length; i += 1) {
    const line = lines[i];
    const lineNumber = i + 1;

    const h2Match = /^##\s+(.+)$/.exec(line);
    if (h2Match) {
      flushCard();
      const heading = h2Match[1].trim();
      const sectionMatch = /^Section:\s*(.+)$/i.exec(heading);
      if (sectionMatch) {
        currentSection = sectionMatch[1].trim();
        inSuiteMetadata = false;
      } else if (/^Suite Metadata$/i.test(heading)) {
        inSuiteMetadata = true;
      } else {
        inSuiteMetadata = false;
      }
      continue;
    }

    const h3Match = /^###\s+(.+)$/.exec(line);
    if (h3Match) {
      flushCard();
      inSuiteMetadata = false;
      const parsed = parseCardHeading(h3Match[1]);
      currentCard = {
        id: parsed.id,
        title: parsed.title,
        deprecated: parsed.deprecated,
        section: currentSection,
        priority: '',
        type: '',
        requirement_ref: '',
        automation_candidate: '',
        preconditions: '',
        steps: [],
        expected_result: '',
        line: lineNumber,
        fieldLines: {},
      };
      continue;
    }

    if (!currentCard || inSuiteMetadata) {
      continue;
    }

    const fieldMatch = /^[-*]\s+\*\*([^*]+)\*\*:?\s*(.*)$/.exec(line);
    if (fieldMatch) {
      finalizeCardBlock(currentCard, activeBlockKey, activeBlockLines, errors, fileLabel);
      activeBlockKey = null;
      activeBlockLines = [];

      const canonicalKey = FIELD_ALIASES.get(normalizeFieldKey(fieldMatch[1]));
      if (!canonicalKey) {
        continue;
      }

      currentCard.fieldLines[canonicalKey] = lineNumber;
      const inlineVal = fieldMatch[2].trim();

      if (
        canonicalKey === 'preconditions' ||
        canonicalKey === 'steps' ||
        canonicalKey === 'expected_result'
      ) {
        activeBlockKey = canonicalKey;
        activeBlockLines = inlineVal ? [{ text: inlineVal, line: lineNumber }] : [];
      } else {
        currentCard[canonicalKey] = inlineVal;
      }
      continue;
    }

    if (activeBlockKey) {
      if (line.trim() === '') {
        continue;
      }
      if (/^\s+/.test(line)) {
        activeBlockLines.push({ text: line, line: lineNumber });
      } else {
        finalizeCardBlock(currentCard, activeBlockKey, activeBlockLines, errors, fileLabel);
        activeBlockKey = null;
        activeBlockLines = [];
      }
    }
  }

  flushCard();

  if (cases.length === 0 && errors.length === 0) {
    errors.push(`${fileLabel}:1: No test cases found in suite`);
  }

  return { cases, errors };
}

export function buildTestRailSingleRows(cases) {
  const rows = [TESTRAIL_SINGLE_HEADERS];
  for (const tc of cases) {
    const stepsText = tc.steps.map((step, idx) => `${idx + 1}. ${step.text}`).join('\n');
    rows.push([
      `${tc.id}: ${tc.title}`,
      tc.section,
      'Test Case (Text)',
      tc.type,
      tc.priority,
      tc.preconditions,
      stepsText,
      tc.expected_result,
      tc.requirement_ref,
    ]);
  }
  return rows;
}

export function buildTestRailMultiRows(cases) {
  const rows = [TESTRAIL_MULTI_HEADERS];
  for (const tc of cases) {
    tc.steps.forEach((step, idx) => {
      const isFirst = idx === 0;
      const isLast = idx === tc.steps.length - 1;
      const stepExpected =
        step.expected !== null ? step.expected : isLast ? tc.expected_result : '';
      rows.push([
        isFirst ? `${tc.id}: ${tc.title}` : '',
        isFirst ? tc.section : '',
        isFirst ? 'Test Case (Steps)' : '',
        isFirst ? tc.type : '',
        isFirst ? tc.priority : '',
        isFirst ? tc.preconditions : '',
        step.text,
        stepExpected,
        isFirst ? tc.requirement_ref : '',
      ]);
    });
  }
  return rows;
}

export function buildGoogleSheetsRows(cases) {
  const rows = [SHEETS_HEADERS];
  for (const tc of cases) {
    const stepsText = tc.steps.map((step, idx) => `${idx + 1}. ${step.text}`).join('\n');
    rows.push([
      tc.id,
      tc.section,
      tc.title,
      tc.type,
      tc.priority,
      tc.requirement_ref,
      tc.preconditions,
      stepsText,
      tc.expected_result,
      tc.automation_candidate,
      '',
      '',
      '',
      '',
    ]);
  }
  return rows;
}

function requireArgValue(argv, index, flag) {
  if (index >= argv.length || argv[index].startsWith('--')) {
    throw new Error(`Missing value for ${flag}`);
  }
  return argv[index];
}

function parseCliArgs(argv) {
  const args = {
    root: process.cwd(),
    input: null,
    output: null,
    outDir: null,
    config: null,
    preset: null,
    separateSteps: null,
    bom: true,
    includeDeprecated: false,
    validateOnly: false,
    help: false,
  };

  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === '--help' || arg === '-h') {
      args.help = true;
    } else if (arg === '--root') {
      args.root = path.resolve(requireArgValue(argv, ++i, '--root'));
    } else if (arg === '--input' || arg === '-i') {
      args.input = requireArgValue(argv, ++i, arg);
    } else if (arg === '--output' || arg === '-o') {
      args.output = requireArgValue(argv, ++i, arg);
    } else if (arg === '--out-dir') {
      args.outDir = requireArgValue(argv, ++i, '--out-dir');
    } else if (arg === '--config') {
      args.config = requireArgValue(argv, ++i, '--config');
    } else if (arg === '--preset') {
      const val = requireArgValue(argv, ++i, '--preset').toLowerCase();
      if (!['testrail', 'sheets', 'all'].includes(val)) {
        throw new Error(`Invalid --preset "${val}" (expected testrail, sheets, or all)`);
      }
      args.preset = val;
    } else if (arg === '--separate-steps') {
      args.separateSteps = true;
    } else if (arg === '--single-row') {
      args.separateSteps = false;
    } else if (arg === '--bom') {
      args.bom = true;
    } else if (arg === '--no-bom') {
      args.bom = false;
    } else if (arg === '--include-deprecated') {
      args.includeDeprecated = true;
    } else if (arg === '--validate-only') {
      args.validateOnly = true;
    } else if (!arg.startsWith('-') && !args.input) {
      args.input = arg;
    } else {
      throw new Error(`Unknown CLI argument: ${arg}`);
    }
  }

  return args;
}

function printHelp() {
  console.log(`Usage: node skills/qa-design-tests/scripts/export-csv.mjs [options]

Options:
  -i, --input <path>        Markdown suite file or directory (default: <root>/.qa/suites)
  -o, --output <path>       Explicit CSV output file path (single suite + single preset only)
      --out-dir <dir>       Output directory for CSV files (default: <root>/.qa/exports)
      --root <dir>          Workspace root for config and default .qa/ paths (default: cwd)
      --config <path>       Path to test-export.md (default: <root>/docs/qa/test-export.md)
      --preset <name>       Export preset: testrail | sheets | all (default from config or testrail)
      --separate-steps      Use TestRail Multi-Row (Separate Steps) layout
      --single-row          Use TestRail Single-Row (Text) layout
      --bom / --no-bom      Include UTF-8 BOM (default: --bom)
      --include-deprecated  Include [Deprecated] test cases in CSV output
      --validate-only       Validate Markdown suite(s) without writing CSV files
  -h, --help                Show this help message`);
}

function resolveSuiteFiles(inputPath) {
  if (!fs.existsSync(inputPath)) {
    throw new Error(`Input path does not exist: ${inputPath}`);
  }
  const stat = fs.statSync(inputPath);
  if (stat.isFile()) {
    return [inputPath];
  }
  if (stat.isDirectory()) {
    const files = fs
      .readdirSync(inputPath, { withFileTypes: true })
      .filter((entry) => entry.isFile() && entry.name.toLowerCase().endsWith('.md'))
      .map((entry) => path.join(inputPath, entry.name))
      .sort();
    if (files.length === 0) {
      throw new Error(`No Markdown (.md) suite files found in directory: ${inputPath}`);
    }
    return files;
  }
  throw new Error(`Unsupported input path type: ${inputPath}`);
}

function main() {
  let args;
  try {
    args = parseCliArgs(process.argv.slice(2));
  } catch (err) {
    console.error(`Error: ${err.message}`);
    process.exitCode = 1;
    return;
  }

  if (args.help) {
    printHelp();
    return;
  }

  const configPath = args.config
    ? path.resolve(args.root, args.config)
    : path.join(args.root, 'docs', 'qa', 'test-export.md');
  const config = loadExportConfig(configPath);

  const preset = args.preset ?? config.preset;
  const separateSteps = args.separateSteps !== null ? args.separateSteps : config.separateSteps;
  const inputTarget = args.input
    ? path.resolve(args.root, args.input)
    : path.resolve(args.root, config.suitesDir);
  const outDir = args.outDir
    ? path.resolve(args.root, args.outDir)
    : path.resolve(args.root, config.exportsDir);

  let suiteFiles;
  try {
    suiteFiles = resolveSuiteFiles(inputTarget);
  } catch (err) {
    console.error(`Error: ${err.message}`);
    process.exitCode = 1;
    return;
  }

  if (args.output && (preset === 'all' || suiteFiles.length > 1)) {
    console.error(
      'Error: --output cannot be used with --preset all or multiple suite files (use --out-dir instead)'
    );
    process.exitCode = 1;
    return;
  }

  const parsedSuites = [];
  const allErrors = [];
  for (const filePath of suiteFiles) {
    const fileLabel = path.relative(args.root, filePath) || path.basename(filePath);
    const raw = fs.readFileSync(filePath, 'utf8');
    const result = parseAndValidateSuite(raw, fileLabel);
    allErrors.push(...result.errors);
    parsedSuites.push({ filePath, fileLabel, cases: result.cases });
  }

  if (allErrors.length > 0) {
    for (const err of allErrors) {
      console.error(err);
    }
    process.exitCode = 1;
    return;
  }

  if (args.validateOnly) {
    console.log(`Validated ${parsedSuites.length} suite file(s) with 0 errors.`);
    return;
  }

  const presetsToWrite = preset === 'all' ? ['testrail', 'sheets'] : [preset];
  for (const suite of parsedSuites) {
    const activeCases = args.includeDeprecated
      ? suite.cases
      : suite.cases.filter((tc) => !tc.deprecated);
    const slug = path.basename(suite.filePath, path.extname(suite.filePath));

    for (const activePreset of presetsToWrite) {
      let rows;
      if (activePreset === 'sheets') {
        rows = buildGoogleSheetsRows(activeCases);
      } else if (separateSteps) {
        rows = buildTestRailMultiRows(activeCases);
      } else {
        rows = buildTestRailSingleRows(activeCases);
      }

      const destPath = args.output
        ? path.resolve(args.root, args.output)
        : path.join(outDir, `${slug}-${activePreset}.csv`);
      fs.mkdirSync(path.dirname(destPath), { recursive: true });
      fs.writeFileSync(destPath, serializeRfc4180Csv(rows, { bom: args.bom }), 'utf8');
      console.log(`Exported ${activeCases.length} case(s) -> ${destPath}`);
    }
  }
}

const isDirectRun =
  process.argv[1] && path.resolve(process.argv[1]) === path.resolve(fileURLToPath(import.meta.url));
if (isDirectRun) {
  main();
}

#!/usr/bin/env node

import fs from 'node:fs';
import path from 'node:path';

const ALLOWED_FRONTMATTER_KEYS = new Set([
  'name',
  'description',
  'disable-model-invocation',
  'license',
  'metadata',
]);

const SKILL_NAME_RE = /^[a-z0-9-]+$/;
const ALLOWED_LINK_ROOTS = new Set(['references', 'templates', 'scripts']);
const FORBIDDEN_SKILL_DOCS = new Set(['readme.md', 'changelog.md', 'installation_guide.md']);
const BANNED_HARNESS_PATTERNS = [
  { label: '${CLAUDE_*}', regex: /\$\{CLAUDE_[A-Z0-9_]*\}/ },
  { label: '$ARGUMENTS', regex: /\$ARGUMENTS\b/ },
  { label: 'call the Skill tool', regex: /call\s+the\s+Skill\s+tool/i },
  { label: '~/.claude/', regex: /~\/\.claude\// },
  { label: '~/.gemini/', regex: /~\/\.gemini\// },
  { label: '~/.cursor/', regex: /~\/\.cursor\// },
  { label: '~/.codex/', regex: /~\/\.codex\// },
];

const BANNED_SCAFFOLDING_PATTERNS = [
  { label: 'playwright.config', regex: /\bplaywright\.config(?:\.[a-z]+)?\b/i },
  { label: 'cypress.config', regex: /\bcypress\.config(?:\.[a-z]+)?\b/i },
  { label: 'pytest.ini', regex: /\bpytest\.ini\b/i },
  { label: 'npm install', regex: /\bnpm\s+install\b/i },
  { label: 'pnpm add', regex: /\bpnpm\s+add\b/i },
  { label: 'yarn add', regex: /\byarn\s+add\b/i },
  { label: 'pip install', regex: /\bpip\s+install\b/i },
  { label: 'npx playwright', regex: /\bnpx\s+playwright\b/i },
  { label: 'storageState', regex: /\bstorageState\b/ },
];

const CANONICAL_MODEL_INVOKED_SKILLS = [
  'qa-audit-codebase',
  'qa-audit-coverage',
  'qa-audit-diff',
  'qa-execute-tests',
  'qa-interrogate-spec',
  'qa-investigate-defect',
];

const CANONICAL_USER_ONLY_SKILLS = [
  'qa-ask',
  'qa-design-tests',
  'qa-plan-tests',
  'qa-release-gate',
  'qa-retro',
  'qa-triage-defect',
  'qa-unblock',
  'setup-qa-skills',
];

const CANONICAL_QA_SKILLS = [...CANONICAL_MODEL_INVOKED_SKILLS, ...CANONICAL_USER_ONLY_SKILLS].sort();
const AGENTS_MD_MAX_LINES = 45;
const MODEL_INVOKED_DESC_MAX_WORDS = 25;
const MODEL_INVOKED_DESC_MAX_CHARS = 195;
const USER_ONLY_DESC_MAX_WORDS = 18;
const USER_ONLY_DESC_MAX_CHARS = 150;
const USER_ONLY_TRIGGER_CLAUSE_RE = /\b(?:use when|triggers when)\b/i;

/**
 * Strip UTF-8 BOM and normalize line endings to LF.
 */
function normalizeNewlines(text) {
  const withoutBom = text.startsWith('\uFEFF') ? text.slice(1) : text;
  return withoutBom.replace(/\r\n/g, '\n');
}

/**
 * Extract YAML frontmatter and Markdown body from SKILL.md.
 */
function extractFrontmatter(rawText) {
  const text = normalizeNewlines(rawText);
  const lines = text.split('\n');
  if (lines[0] !== '---') {
    throw new Error('SKILL.md must begin with YAML frontmatter delimiter "---" on line 1');
  }
  let endIndex = -1;
  for (let i = 1; i < lines.length; i += 1) {
    if (lines[i] === '---') {
      endIndex = i;
      break;
    }
  }
  if (endIndex === -1) {
    throw new Error('Unclosed YAML frontmatter: missing closing "---" delimiter');
  }
  return {
    frontmatterRaw: lines.slice(1, endIndex).join('\n'),
    body: lines.slice(endIndex + 1).join('\n'),
  };
}

/**
 * Find the first unquoted colon separator (`key: value` or `key:`).
 */
function splitKeyValue(trimmedLine, lineNumber) {
  const match = /^([A-Za-z0-9_.-]+)\s*:(.*)$/.exec(trimmedLine);
  if (!match) {
    throw new Error(`Invalid YAML mapping entry on line ${lineNumber}: "${trimmedLine}"`);
  }
  return { key: match[1], rawValue: match[2] };
}

/**
 * Strip an inline `# comment` outside quotes from a scalar value.
 */
function stripInlineCommentOutsideQuotes(raw) {
  let inSingle = false;
  let inDouble = false;
  for (let i = 0; i < raw.length; i += 1) {
    const ch = raw[i];
    if (ch === "'" && !inDouble) {
      if (inSingle && raw[i + 1] === "'") {
        i += 1;
        continue;
      }
      inSingle = !inSingle;
    } else if (ch === '"' && !inSingle) {
      if (inDouble && raw[i - 1] === '\\') {
        continue;
      }
      inDouble = !inDouble;
    } else if (ch === '#' && !inSingle && !inDouble && (i === 0 || /\s/.test(raw[i - 1]))) {
      return raw.slice(0, i).trim();
    }
  }
  return raw.trim();
}

function parseQuotedString(value, quoteChar, lineNumber) {
  let result = '';
  let closed = false;
  let i = 1;
  while (i < value.length) {
    const ch = value[i];
    if (quoteChar === "'") {
      if (ch === "'") {
        if (value[i + 1] === "'") {
          result += "'";
          i += 2;
          continue;
        }
        closed = true;
        i += 1;
        break;
      }
      result += ch;
      i += 1;
    } else {
      if (ch === '\\') {
        if (i + 1 >= value.length) {
          throw new Error(`Trailing escape in double-quoted YAML string on line ${lineNumber}`);
        }
        const esc = value[i + 1];
        const escapes = { n: '\n', r: '\r', t: '\t', '\\': '\\', '"': '"' };
        result += esc in escapes ? escapes[esc] : esc;
        i += 2;
        continue;
      }
      if (ch === '"') {
        closed = true;
        i += 1;
        break;
      }
      result += ch;
      i += 1;
    }
  }
  if (!closed) {
    throw new Error(`Unclosed YAML quoted string on line ${lineNumber}`);
  }
  const trailing = value.slice(i).trim();
  if (trailing.length > 0) {
    throw new Error(`Unexpected trailing characters after quoted string on line ${lineNumber}`);
  }
  return result;
}

function parseScalar(raw, lineNumber) {
  const cleaned = stripInlineCommentOutsideQuotes(raw);
  if (cleaned === '') {
    return { kind: 'empty' };
  }
  if (/^[|>][+-]?$/.test(cleaned)) {
    return {
      kind: 'block',
      style: cleaned[0],
      chomp: cleaned.length === 2 ? cleaned[1] : 'clip',
    };
  }
  if (cleaned.startsWith('"')) {
    return { kind: 'value', value: parseQuotedString(cleaned, '"', lineNumber) };
  }
  if (cleaned.startsWith("'")) {
    return { kind: 'value', value: parseQuotedString(cleaned, "'", lineNumber) };
  }
  if (/^[[{*&!@`]/.test(cleaned)) {
    throw new Error(`Unsupported YAML syntax on line ${lineNumber}: "${cleaned}"`);
  }
  if (cleaned === 'true') return { kind: 'value', value: true };
  if (cleaned === 'false') return { kind: 'value', value: false };
  if (cleaned === 'null' || cleaned === '~') return { kind: 'value', value: null };
  if (/^-?\d+(?:\.\d+)?$/.test(cleaned)) return { kind: 'value', value: Number(cleaned) };
  return { kind: 'value', value: cleaned };
}

function readBlockScalar(lines, startIndex, parentIndent, style, chomp) {
  let blockIndent = null;
  const rawBlockLines = [];
  let idx = startIndex;

  while (idx < lines.length) {
    const line = lines[idx];
    if (/^\t/.test(line) || /^ *\t/.test(line)) {
      throw new Error(`Illegal tab indentation in YAML block scalar on line ${idx + 1}`);
    }
    if (line.trim() === '') {
      rawBlockLines.push({ empty: true, text: '' });
      idx += 1;
      continue;
    }
    const indent = line.match(/^ */)[0].length;
    if (blockIndent === null) {
      if (indent <= parentIndent) {
        break;
      }
      blockIndent = indent;
    } else if (indent < blockIndent) {
      break;
    }
    rawBlockLines.push({ empty: false, text: line.slice(blockIndent) });
    idx += 1;
  }

  let trailingEmpty = 0;
  for (let i = rawBlockLines.length - 1; i >= 0 && rawBlockLines[i].empty; i -= 1) {
    trailingEmpty += 1;
  }
  const contentLines = rawBlockLines.slice(0, rawBlockLines.length - trailingEmpty);
  if (contentLines.length === 0) {
    return { value: chomp === 'keep' ? '\n'.repeat(trailingEmpty) : '', nextIndex: idx };
  }

  let joined;
  if (style === '|') {
    joined = contentLines.map((entry) => (entry.empty ? '' : entry.text)).join('\n');
  } else {
    const parts = [];
    for (let i = 0; i < contentLines.length; i += 1) {
      if (contentLines[i].empty) {
        parts.push('\n');
      } else {
        const prevWasContent = i > 0 && !contentLines[i - 1].empty;
        parts.push((prevWasContent ? ' ' : '') + contentLines[i].text);
      }
    }
    joined = parts.join('');
  }

  if (chomp === '-') {
    return { value: joined, nextIndex: idx };
  }
  if (chomp === '+') {
    return { value: joined + '\n'.repeat(trailingEmpty + 1), nextIndex: idx };
  }
  return { value: `${joined}\n`, nextIndex: idx };
}

/**
 * Strict subset YAML parser supporting mappings, quoted strings, scalars, and | / > blocks.
 * Fails loudly on tabs, sequences, flow collections, anchors/aliases, or malformed syntax.
 */
function parseStrictYaml(rawText) {
  const text = normalizeNewlines(rawText);
  const lines = text.split('\n');
  const root = {};
  const stack = [{ indent: 0, obj: root, indentResolved: true }];

  let i = 0;
  while (i < lines.length) {
    const line = lines[i];
    const lineNumber = i + 1;

    if (/^\t/.test(line) || /^ *\t/.test(line)) {
      throw new Error(`Illegal tab indentation in YAML on line ${lineNumber}`);
    }

    const trimmed = line.trim();
    if (trimmed === '' || trimmed.startsWith('#')) {
      i += 1;
      continue;
    }

    const indent = line.match(/^ */)[0].length;
    if (trimmed === '-' || trimmed.startsWith('- ')) {
      throw new Error(`Unsupported YAML sequence syntax on line ${lineNumber}`);
    }

    let top = stack[stack.length - 1];
    if (!top.indentResolved) {
      if (indent > top.indent) {
        top.indent = indent;
        top.indentResolved = true;
      } else {
        stack.pop();
        top = stack[stack.length - 1];
      }
    }

    if (top.indentResolved && indent > top.indent) {
      throw new Error(`Unexpected YAML indentation on line ${lineNumber}`);
    }

    while (stack.length > 1 && indent < stack[stack.length - 1].indent) {
      stack.pop();
    }
    top = stack[stack.length - 1];
    if (indent !== top.indent) {
      throw new Error(`Inconsistent YAML indentation on line ${lineNumber}`);
    }

    const { key, rawValue } = splitKeyValue(trimmed, lineNumber);
    if (Object.hasOwn(top.obj, key)) {
      throw new Error(`Duplicate YAML key "${key}" on line ${lineNumber}`);
    }

    const parsed = parseScalar(rawValue, lineNumber);
    if (parsed.kind === 'empty') {
      const child = {};
      top.obj[key] = child;
      stack.push({ indent, obj: child, indentResolved: false });
      i += 1;
    } else if (parsed.kind === 'block') {
      const block = readBlockScalar(lines, i + 1, indent, parsed.style, parsed.chomp);
      top.obj[key] = block.value;
      i = block.nextIndex;
    } else {
      top.obj[key] = parsed.value;
      i += 1;
    }
  }

  return root;
}

function validateSkillName(name, dirName, scope, addError) {
  if (typeof name !== 'string' || name.length === 0) {
    addError(scope, 'Frontmatter "name" must be a non-empty string');
    return;
  }
  if (name.length > 64) {
    addError(scope, `Skill name "${name}" exceeds 64 characters (${name.length})`);
  }
  if (!SKILL_NAME_RE.test(name)) {
    addError(scope, `Skill name "${name}" must match ^[a-z0-9-]+$`);
  }
  if (name.startsWith('-') || name.endsWith('-') || name.includes('--')) {
    addError(scope, `Skill name "${name}" must not have leading, trailing, or consecutive hyphens (--)`);
  }
  if (name !== dirName) {
    addError(scope, `Folder-to-name parity mismatch: folder "${dirName}" vs frontmatter name "${name}"`);
  }
  if (name !== 'setup-qa-skills' && !name.startsWith('qa-')) {
    addError(scope, `Skill name "${name}" must use the "qa-" prefix (only "setup-qa-skills" is exempt)`);
  }
}

function validateFrontmatter(fm, dirName, scope, addError) {
  for (const key of Object.keys(fm)) {
    if (!ALLOWED_FRONTMATTER_KEYS.has(key)) {
      addError(
        scope,
        `Non-portable frontmatter key "${key}" violates allowlist (${[...ALLOWED_FRONTMATTER_KEYS].join(', ')})`
      );
    }
  }

  validateSkillName(fm.name, dirName, scope, addError);

  if (typeof fm.description !== 'string' || fm.description.trim().length === 0) {
    addError(scope, 'Frontmatter "description" must be a non-empty string');
  } else {
    if (fm.description.length > 1024) {
      addError(scope, `Frontmatter "description" exceeds 1024 characters (${fm.description.length})`);
    }
    if (fm.description.includes('<') || fm.description.includes('>')) {
      addError(scope, 'Frontmatter "description" must not contain "<" or ">"');
    }
    validateDescriptionBudget(
      fm.description,
      fm['disable-model-invocation'] === true,
      scope,
      addError
    );
  }

  if ('disable-model-invocation' in fm && typeof fm['disable-model-invocation'] !== 'boolean') {
    addError(scope, 'Frontmatter "disable-model-invocation" must be a boolean');
  }
  if ('license' in fm && (typeof fm.license !== 'string' || fm.license.trim().length === 0)) {
    addError(scope, 'Frontmatter "license" must be a non-empty string');
  }
  if ('metadata' in fm && (typeof fm.metadata !== 'object' || fm.metadata === null)) {
    addError(scope, 'Frontmatter "metadata" must be a YAML mapping');
  }
}

/**
 * Enforce context-load budgets on SKILL.md descriptions.
 */
function validateDescriptionBudget(description, isUserOnly, scope, addError) {
  const trimmed = description.trim();
  const wordCount = trimmed.split(/\s+/).filter(Boolean).length;

  if (isUserOnly) {
    if (wordCount > USER_ONLY_DESC_MAX_WORDS) {
      addError(
        scope,
        `User-only description has ${wordCount} words (context-load budget <= ${USER_ONLY_DESC_MAX_WORDS})`
      );
    }
    if (trimmed.length > USER_ONLY_DESC_MAX_CHARS) {
      addError(
        scope,
        `User-only description has ${trimmed.length} chars (context-load budget <= ${USER_ONLY_DESC_MAX_CHARS})`
      );
    }
    if (USER_ONLY_TRIGGER_CLAUSE_RE.test(trimmed)) {
      addError(
        scope,
        'User-only description must not include trigger clauses ("use when" / "triggers when")'
      );
    }
    return;
  }

  if (wordCount > MODEL_INVOKED_DESC_MAX_WORDS) {
    addError(
      scope,
      `Model-invoked description has ${wordCount} words (context-load budget <= ${MODEL_INVOKED_DESC_MAX_WORDS})`
    );
  }
  if (trimmed.length > MODEL_INVOKED_DESC_MAX_CHARS) {
    addError(
      scope,
      `Model-invoked description has ${trimmed.length} chars (context-load budget <= ${MODEL_INVOKED_DESC_MAX_CHARS})`
    );
  }
}

function validateOpenAiYaml(skillDir, fm, scope, addError) {
  const openaiPath = path.join(skillDir, 'agents', 'openai.yaml');
  if (!fs.existsSync(openaiPath) || !fs.statSync(openaiPath).isFile()) {
    addError(scope, 'Missing required agents/openai.yaml');
    return;
  }

  let parsed;
  try {
    parsed = parseStrictYaml(fs.readFileSync(openaiPath, 'utf8'));
  } catch (err) {
    addError(scope, `Invalid agents/openai.yaml: ${err.message}`);
    return;
  }

  const iface = parsed?.interface;
  if (!iface || typeof iface !== 'object') {
    addError(scope, 'agents/openai.yaml must define an "interface" mapping');
  } else {
    if (typeof iface.display_name !== 'string' || iface.display_name.trim().length === 0) {
      addError(scope, 'agents/openai.yaml must define non-empty "interface.display_name"');
    }
    if (
      typeof iface.short_description !== 'string' ||
      iface.short_description.trim().length === 0
    ) {
      addError(scope, 'agents/openai.yaml must define non-empty "interface.short_description"');
    }
  }

  const disableModel = fm?.['disable-model-invocation'] === true;
  const allowImplicit = parsed?.policy?.allow_implicit_invocation;

  if (
    parsed?.policy !== undefined &&
    (typeof parsed.policy !== 'object' || parsed.policy === null)
  ) {
    addError(scope, 'agents/openai.yaml "policy" must be a mapping');
    return;
  }
  if (allowImplicit !== undefined && typeof allowImplicit !== 'boolean') {
    addError(scope, 'agents/openai.yaml "policy.allow_implicit_invocation" must be a boolean');
    return;
  }

  if (fm) {
    if (disableModel && allowImplicit !== false) {
      addError(
        scope,
        'Invocation parity mismatch: SKILL.md sets "disable-model-invocation: true" without agents/openai.yaml "policy.allow_implicit_invocation: false"'
      );
    }
    if (allowImplicit === false && !disableModel) {
      addError(
        scope,
        'Invocation parity mismatch: agents/openai.yaml sets "policy.allow_implicit_invocation: false" without SKILL.md "disable-model-invocation: true"'
      );
    }
  }
}

function countLines(rawText) {
  const normalized = normalizeNewlines(rawText);
  if (normalized.length === 0) return 0;
  const trimmedTrailing = normalized.endsWith('\n') ? normalized.slice(0, -1) : normalized;
  if (trimmedTrailing.length === 0) return 1;
  return trimmedTrailing.split('\n').length;
}

/**
 * Remove fenced code blocks (``` or ~~~) and inline code spans (`...`).
 */
function stripFencedAndInlineCode(markdown) {
  const lines = normalizeNewlines(markdown).split('\n');
  const outLines = [];
  let fenceChar = null;
  let fenceLen = 0;

  for (const line of lines) {
    const fenceMatch = /^ {0,3}(`{3,}|~{3,})/.exec(line);
    if (!fenceChar && fenceMatch) {
      fenceChar = fenceMatch[1][0];
      fenceLen = fenceMatch[1].length;
      continue;
    }
    if (fenceChar) {
      const closeMatch = new RegExp(`^ {0,3}${fenceChar}{${fenceLen},}\\s*$`);
      if (closeMatch.test(line)) {
        fenceChar = null;
        fenceLen = 0;
      }
      continue;
    }
    outLines.push(line);
  }

  return outLines.join('\n').replace(/(`+)([\s\S]*?)\1/g, '');
}

function validateSkillLinks(body, skillDir, scope, addError) {
  const prose = stripFencedAndInlineCode(body);
  const linkRe = /(?<!!)\[[^\]]*\]\(([^)]+)\)/g;
  const resolvedSkillRoot = path.resolve(skillDir);

  let match;
  while ((match = linkRe.exec(prose)) !== null) {
    const rawInside = match[1].trim();
    const target = rawInside.split(/\s+/)[0].replace(/^<|>$/g, '');
    if (
      target === '' ||
      target.startsWith('#') ||
      /^https?:\/\//i.test(target) ||
      /^mailto:/i.test(target)
    ) {
      continue;
    }

    const filePart = target.split('#')[0];
    if (filePart.includes('\\')) {
      addError(scope, `Backslash "\\" is forbidden in relative link "${target}"`);
      continue;
    }
    if (filePart.startsWith('/') || /^[A-Za-z]:/.test(filePart) || filePart.startsWith('~/')) {
      addError(scope, `Absolute or home path is forbidden in relative link "${target}"`);
      continue;
    }
    const segments = filePart.split('/');
    if (segments.includes('..')) {
      addError(scope, `Parent directory traversal ".." is forbidden in relative link "${target}"`);
      continue;
    }
    if (!ALLOWED_LINK_ROOTS.has(segments[0])) {
      addError(
        scope,
        `Relative link "${target}" must resolve under references/, templates/, or scripts/`
      );
      continue;
    }
    if (segments.length !== 2 || segments[1] === '' || segments[1] === '.') {
      addError(
        scope,
        `Relative link "${target}" must be 1-level deep under references/, templates/, or scripts/`
      );
      continue;
    }

    const resolvedTarget = path.resolve(resolvedSkillRoot, filePart);
    if (!resolvedTarget.startsWith(`${resolvedSkillRoot}${path.sep}`)) {
      addError(scope, `Relative link "${target}" escapes skill directory`);
      continue;
    }
    if (!fs.existsSync(resolvedTarget) || !fs.statSync(resolvedTarget).isFile()) {
      addError(scope, `Broken relative link target "${target}" does not exist`);
    }
  }
}

function hasTableOfContents(content) {
  if (/^#{1,4}\s+(?:table of contents|toc)\b/im.test(content)) {
    return true;
  }
  if (
    /^#{1,4}\s+contents\b/im.test(content) &&
    /\[[^\]]+\]\(#[^)]+\)/.test(content)
  ) {
    return true;
  }
  const anchorItems = content.match(/^\s*(?:[-*]|\d+\.)\s+\[[^\]]+\]\(#[^)]+\)/gm) ?? [];
  return anchorItems.length >= 2;
}

function walkFiles(dir, baseDir = dir) {
  if (!fs.existsSync(dir)) return [];
  const results = [];
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  for (const entry of entries) {
    const fullPath = path.join(dir, entry.name);
    const relPath = path.relative(baseDir, fullPath).split(path.sep).join('/');
    if (entry.isDirectory()) {
      results.push(...walkFiles(fullPath, baseDir));
    } else if (entry.isFile()) {
      results.push({ fullPath, relPath, name: entry.name });
    }
  }
  return results;
}

function validateReferenceTocs(skillDir, scope, addError) {
  const refsDir = path.join(skillDir, 'references');
  if (!fs.existsSync(refsDir) || !fs.statSync(refsDir).isDirectory()) {
    return;
  }
  for (const file of walkFiles(refsDir, skillDir)) {
    if (!file.name.toLowerCase().endsWith('.md')) continue;
    const content = fs.readFileSync(file.fullPath, 'utf8');
    const lineCount = countLines(content);
    if (lineCount > 100 && !hasTableOfContents(content)) {
      addError(
        scope,
        `Reference doc "${file.relPath}" has ${lineCount} lines (> 100) and requires a Table of Contents (TOC)`
      );
    }
  }
}

function scanBannedPatterns(content, patterns, relPath, scope, category, addError) {
  for (const pattern of patterns) {
    const match = pattern.regex.exec(content);
    if (match) {
      addError(scope, `${category} "${match[0]}" found in "${relPath}"`);
    }
  }
}

function validateSkillFilesHygiene(skillDir, scope, addError) {
  for (const file of walkFiles(skillDir, skillDir)) {
    if (FORBIDDEN_SKILL_DOCS.has(file.name.toLowerCase())) {
      addError(scope, `Forbidden human documentation file "${file.relPath}" inside skill folder`);
    }
    const content = fs.readFileSync(file.fullPath, 'utf8');
    if (content.includes('\0')) continue;
    scanBannedPatterns(content, BANNED_HARNESS_PATTERNS, file.relPath, scope, 'Banned harness token', addError);
    scanBannedPatterns(
      content,
      BANNED_SCAFFOLDING_PATTERNS,
      file.relPath,
      scope,
      'Banned framework scaffolding token',
      addError
    );
  }
}

const NON_THIRD_PERSON_PRONOUN_RE = /^(?:you|your|i|i'm|i've|we|we're|our|let's)\b/i;
const LEADING_IMPERATIVE_VERB_RE =
  /^(?:use|run|audit|design|investigate|triage|interrogate|plan|check|find|create|generate|write|build|configure|install|analyze|analyse|review|verify|validate|debug|fix|help|inspect|scan|detect|identify|evaluate|assess|report|export|perform|execute|set\s+up)\b(?![-])/i;

function escapeRegExp(text) {
  return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function loadGlossaryAvoidTerms(glossaryPath) {
  if (!fs.existsSync(glossaryPath) || !fs.statSync(glossaryPath).isFile()) {
    return [];
  }
  const content = normalizeNewlines(fs.readFileSync(glossaryPath, 'utf8'));
  const canonicalTerms = new Set();
  for (const match of content.matchAll(/^\*\*([^*]+)\*\*:/gm)) {
    canonicalTerms.add(match[1].trim().toLowerCase());
  }

  const avoidTerms = new Map();
  for (const match of content.matchAll(/^_Avoid_:\s*(.+)$/gm)) {
    const items = match[1].split(',');
    for (const item of items) {
      const cleaned = item.replace(/\([^)]*\)/g, '').trim();
      if (!cleaned) continue;
      const lower = cleaned.toLowerCase();
      if (canonicalTerms.has(lower) || avoidTerms.has(lower)) continue;
      const pluralSuffix = lower.endsWith('s') ? '' : 's?';
      avoidTerms.set(lower, {
        term: cleaned,
        regex: new RegExp(`(?<![A-Za-z0-9_-])${escapeRegExp(cleaned)}${pluralSuffix}(?![A-Za-z0-9_-])`, 'i'),
      });
    }
  }
  return [...avoidTerms.values()];
}

function loadEvalCoverage(evalsDir) {
  if (!fs.existsSync(evalsDir) || !fs.statSync(evalsDir).isDirectory()) {
    return { exists: false, names: new Set(), indexTexts: [] };
  }

  const names = new Set();
  const indexTexts = [];

  function walkEvalEntries(dir) {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const fullPath = path.join(dir, entry.name);
      if (entry.isDirectory()) {
        names.add(entry.name);
        walkEvalEntries(fullPath);
      } else if (entry.isFile()) {
        const stem = path.basename(entry.name, path.extname(entry.name));
        names.add(stem);
        if (
          dir === evalsDir &&
          /^(?:readme\.md|.*matrix.*\.md|.*\.(?:json|ya?ml))$/i.test(entry.name)
        ) {
          indexTexts.push(fs.readFileSync(fullPath, 'utf8'));
        }
      }
    }
  }

  walkEvalEntries(evalsDir);
  return { exists: true, names, indexTexts };
}

function isSkillCoveredInEvals(dirName, evalCoverage) {
  if (!evalCoverage.exists) return false;
  if (evalCoverage.names.has(dirName)) return true;
  const tokenRe = new RegExp(`(?<![a-z0-9-])${escapeRegExp(dirName)}(?![a-z0-9-])`);
  return evalCoverage.indexTexts.some((text) => tokenRe.test(text));
}

function validateSkillWarnings(body, fm, scope, avoidTerms, addWarning) {
  const words = body.trim().split(/\s+/).filter(Boolean);
  if (words.length > 2000) {
    addWarning(scope, `SKILL.md body has ${words.length} words (target <= 2,000 words)`);
  }

  if (typeof fm?.description === 'string' && fm.description.trim().length > 0) {
    const desc = fm.description.trim();
    if (NON_THIRD_PERSON_PRONOUN_RE.test(desc) || LEADING_IMPERATIVE_VERB_RE.test(desc)) {
      addWarning(
        scope,
        'Frontmatter "description" appears non-third-person (use third-person phrasing such as "Audits ..." or "Designs ...")'
      );
    }
  }

  if (avoidTerms.length > 0) {
    const proseOnly = stripFencedAndInlineCode(body)
      .replace(/(?<!!)\[([^\]]*)\]\([^)]+\)/g, '$1')
      .replace(/\b[A-Z]{2,}-(?:NNN|\d+)\b/g, ' ');
    for (const entry of avoidTerms) {
      if (entry.regex.test(proseOnly)) {
        addWarning(scope, `GLOSSARY.md _Avoid_ term "${entry.term}" found in SKILL.md prose`);
      }
    }
  }
}

function validateSkillDirectory(
  skillsDir,
  dirName,
  { strict, avoidTerms, evalCoverage },
  addError,
  addWarning
) {
  const skillDir = path.join(skillsDir, dirName);
  const scope = `skills/${dirName}`;
  const skillMdPath = path.join(skillDir, 'SKILL.md');

  validateSkillFilesHygiene(skillDir, scope, addError);
  validateReferenceTocs(skillDir, scope, addError);

  if (!fs.existsSync(skillMdPath) || !fs.statSync(skillMdPath).isFile()) {
    addError(scope, 'Missing required SKILL.md');
    return;
  }

  const rawSkillMd = fs.readFileSync(skillMdPath, 'utf8');
  const lineCount = countLines(rawSkillMd);
  if (lineCount >= 500) {
    addError(scope, `SKILL.md has ${lineCount} lines (must be < 500 lines)`);
  }

  let fm = null;
  let body = rawSkillMd;
  try {
    const extracted = extractFrontmatter(rawSkillMd);
    fm = parseStrictYaml(extracted.frontmatterRaw);
    body = extracted.body;
    validateFrontmatter(fm, dirName, scope, addError);
  } catch (err) {
    addError(scope, `Invalid SKILL.md frontmatter YAML: ${err.message}`);
  }

  validateSkillLinks(body, skillDir, scope, addError);
  validateOpenAiYaml(skillDir, fm, scope, addError);
  validateSkillWarnings(body, fm, scope, avoidTerms, addWarning);

  if (!isSkillCoveredInEvals(dirName, evalCoverage)) {
    const evalMsg = `Missing evals/ coverage mapping for "${dirName}"`;
    if (strict) {
      addError(scope, evalMsg);
    } else {
      addWarning(scope, evalMsg);
    }
  }
}

/**
 * Parse CLI arguments for validate-skills.
 */
function parseArgs(argv) {
  const options = {
    strict: false,
    root: process.cwd(),
    skillsDir: null,
    evalsDir: null,
    glossaryPath: null,
    help: false,
  };

  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === '--strict') {
      options.strict = true;
    } else if (arg === '--help' || arg === '-h') {
      options.help = true;
    } else if (arg === '--root') {
      options.root = path.resolve(requireArgValue(argv, ++i, '--root'));
    } else if (arg === '--skills-dir') {
      options.skillsDir = path.resolve(requireArgValue(argv, ++i, '--skills-dir'));
    } else if (arg === '--evals-dir') {
      options.evalsDir = path.resolve(requireArgValue(argv, ++i, '--evals-dir'));
    } else if (arg === '--glossary') {
      options.glossaryPath = path.resolve(requireArgValue(argv, ++i, '--glossary'));
    } else {
      throw new Error(`Unknown CLI argument: ${arg}`);
    }
  }

  return {
    strict: options.strict,
    help: options.help,
    root: options.root,
    hasCustomSkillsDir: options.skillsDir !== null,
    skillsDir: options.skillsDir ?? path.join(options.root, 'skills'),
    evalsDir: options.evalsDir ?? path.join(options.root, 'evals'),
    glossaryPath: options.glossaryPath ?? path.join(options.root, 'GLOSSARY.md'),
  };
}

function requireArgValue(argv, index, flag) {
  if (index >= argv.length || argv[index].startsWith('--')) {
    throw new Error(`Missing value for ${flag}`);
  }
  return argv[index];
}

function printHelp() {
  console.log(`Usage: node scripts/validate-skills.mjs [options]

Options:
  --strict              Fail on missing/empty skills/ and missing evals/ coverage
  --root <path>         Base workspace path (defaults to cwd)
  --skills-dir <path>   Override skills directory path
  --evals-dir <path>    Override evals directory path
  --glossary <path>     Override GLOSSARY.md path
  -h, --help            Show this help message`);
}

function getSkillDirectories(skillsDir) {
  if (!fs.existsSync(skillsDir)) {
    return { exists: false, dirs: [] };
  }
  const stat = fs.statSync(skillsDir);
  if (!stat.isDirectory()) {
    return { exists: false, dirs: [] };
  }
  const entries = fs.readdirSync(skillsDir, { withFileTypes: true });
  const dirs = entries
    .filter((entry) => entry.isDirectory() && !entry.name.startsWith('.'))
    .map((entry) => entry.name)
    .sort();
  return { exists: true, dirs };
}

/**
 * Enforce repo-level purity guardrails: AGENTS.md context budget, contract scaffolding bans, and 14-skill topology lock.
 */
function validateRepoPurityGuardrails(config, dirs, addError) {
  const agentsMdPath = path.join(config.root, 'AGENTS.md');
  if (fs.existsSync(agentsMdPath) && fs.statSync(agentsMdPath).isFile()) {
    const lineCount = countLines(fs.readFileSync(agentsMdPath, 'utf8'));
    if (lineCount > AGENTS_MD_MAX_LINES) {
      addError(
        'AGENTS.md',
        `AGENTS.md has ${lineCount} lines (context-load budget <= ${AGENTS_MD_MAX_LINES} lines)`
      );
    }
  }

  const contractPath = path.join(config.root, 'docs', 'qa-harness-contract.md');
  if (fs.existsSync(contractPath) && fs.statSync(contractPath).isFile()) {
    const contractText = fs.readFileSync(contractPath, 'utf8');
    scanBannedPatterns(
      contractText,
      BANNED_SCAFFOLDING_PATTERNS,
      'docs/qa-harness-contract.md',
      'docs/qa-harness-contract.md',
      'Banned framework scaffolding token',
      addError
    );
  }

  const purityDocPath = path.join(config.root, 'docs', 'agents', 'scope-and-purity.md');
  if (config.strict && fs.existsSync(purityDocPath) && fs.statSync(purityDocPath).isFile()) {
    const unexpected = dirs.filter((dir) => !CANONICAL_QA_SKILLS.includes(dir));
    const missing = CANONICAL_QA_SKILLS.filter((skill) => !dirs.includes(skill));
    if (unexpected.length > 0 || missing.length > 0) {
      const parts = [];
      if (unexpected.length > 0) parts.push(`unexpected [${unexpected.join(', ')}]`);
      if (missing.length > 0) parts.push(`missing [${missing.join(', ')}]`);
      addError(
        'skills/',
        `14-skill topology lock violation under scope-and-purity.md: ${parts.join('; ')}`
      );
    }
  }
}

function main() {
  let config;
  try {
    config = parseArgs(process.argv.slice(2));
  } catch (err) {
    console.error(`[ERROR] cli: ${err.message}`);
    process.exit(1);
  }

  if (config.help) {
    printHelp();
    process.exit(0);
  }

  const errors = [];
  const warnings = [];

  const addError = (scope, message) => errors.push({ scope, message });
  const addWarning = (scope, message) => warnings.push({ scope, message });

  const { exists, dirs } = getSkillDirectories(config.skillsDir);
  if (!exists || dirs.length === 0) {
    const reason = !exists
      ? `skills directory not found at ${config.skillsDir}`
      : `no skill directories found in ${config.skillsDir}`;
    if (config.strict) {
      addError('skills/', reason);
    } else {
      addWarning('skills/', reason);
    }
  } else {
    if (!config.hasCustomSkillsDir) {
      validateRepoPurityGuardrails(config, dirs, addError);
    }
    const avoidTerms = loadGlossaryAvoidTerms(config.glossaryPath);
    const evalCoverage = loadEvalCoverage(config.evalsDir);
    const context = { strict: config.strict, avoidTerms, evalCoverage };
    for (const dirName of dirs) {
      validateSkillDirectory(config.skillsDir, dirName, context, addError, addWarning);
    }
  }

  for (const err of errors) {
    console.error(`[ERROR] ${err.scope}: ${err.message}`);
  }
  for (const warn of warnings) {
    console.warn(`[WARN] ${warn.scope}: ${warn.message}`);
  }

  console.log(
    `Validated ${dirs.length} skill(s). Errors: ${errors.length}, Warnings: ${warnings.length}`
  );
  process.exit(errors.length > 0 ? 1 : 0);
}

main();

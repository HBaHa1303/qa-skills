import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(__dirname, '..');
const VALIDATOR_PATH = path.join(REPO_ROOT, 'scripts', 'validate-skills.mjs');

function createTempWorkspace() {
  return fs.mkdtempSync(path.join(os.tmpdir(), 'qa-skills-test-'));
}

function writeFiles(baseDir, fileMap) {
  for (const [relPath, content] of Object.entries(fileMap)) {
    const fullPath = path.join(baseDir, relPath);
    fs.mkdirSync(path.dirname(fullPath), { recursive: true });
    fs.writeFileSync(fullPath, content, 'utf8');
  }
}

function runValidator(args = [], cwd = REPO_ROOT) {
  return spawnSync(process.execPath, [VALIDATOR_PATH, ...args], {
    cwd,
    encoding: 'utf8',
  });
}

function makeValidSkillFiles(name = 'qa-sample-skill', overrides = {}) {
  const skillMd =
    overrides.skillMd ??
    `---
name: ${name}
description: Audits sample modules for failure modes when reviewing code.
---

# Sample Skill

Checks \`docs/qa/context.md\` and applies [checklist](references/checklist.md).
`;

  const openaiYaml =
    overrides.openaiYaml ??
    `interface:
  display_name: "QA Sample Skill"
  short_description: "Audits sample modules for failure modes"
`;

  const files = {
    [`skills/${name}/SKILL.md`]: skillMd,
    [`skills/${name}/agents/openai.yaml`]: openaiYaml,
    [`skills/${name}/references/checklist.md`]: '# Checklist\n\n- Check boundaries.\n',
    'GLOSSARY.md': fs.readFileSync(path.join(REPO_ROOT, 'GLOSSARY.md'), 'utf8'),
    ...(overrides.extraFiles ?? {}),
  };

  if (overrides.includeEval !== false) {
    files[`evals/${name}/scenario.md`] = `# Eval for ${name}\n`;
  }

  return files;
}

test('empty or missing skills/ exits 0 with warning by default, and exits 1 with --strict', async (t) => {
  await t.test('missing skills directory', () => {
    const tmp = createTempWorkspace();
    try {
      const def = runValidator(['--root', tmp]);
      assert.equal(def.status, 0, def.stderr);
      assert.match(def.stdout + def.stderr, /\[WARN\]/i);

      const strict = runValidator(['--root', tmp, '--strict']);
      assert.equal(strict.status, 1);
      assert.match(strict.stdout + strict.stderr, /\[ERROR\]/i);
    } finally {
      fs.rmSync(tmp, { recursive: true, force: true });
    }
  });

  await t.test('empty skills directory', () => {
    const tmp = createTempWorkspace();
    try {
      fs.mkdirSync(path.join(tmp, 'skills'));
      const def = runValidator(['--root', tmp]);
      assert.equal(def.status, 0, def.stderr);
      assert.match(def.stdout + def.stderr, /\[WARN\]/i);

      const strict = runValidator(['--root', tmp, '--strict']);
      assert.equal(strict.status, 1);
      assert.match(strict.stdout + strict.stderr, /\[ERROR\]/i);
    } finally {
      fs.rmSync(tmp, { recursive: true, force: true });
    }
  });
});

test('valid skill fixture passes in both default and --strict modes with zero warnings', () => {
  const tmp = createTempWorkspace();
  try {
    writeFiles(tmp, makeValidSkillFiles('qa-sample-skill'));
    const def = runValidator(['--root', tmp]);
    assert.equal(def.status, 0, def.stdout + def.stderr);
    assert.doesNotMatch(def.stdout + def.stderr, /\[ERROR\]|\[WARN\]/);

    const strict = runValidator(['--root', tmp, '--strict']);
    assert.equal(strict.status, 0, strict.stdout + strict.stderr);
    assert.doesNotMatch(strict.stdout + strict.stderr, /\[ERROR\]|\[WARN\]/);
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
});

test('valid setup-qa-skills exception without qa- prefix passes --strict', () => {
  const tmp = createTempWorkspace();
  try {
    writeFiles(
      tmp,
      makeValidSkillFiles('setup-qa-skills', {
        skillMd: `---
name: setup-qa-skills
description: Configures repository QA conventions and instruction files for agent harnesses.
disable-model-invocation: true
---

# Setup QA Skills

Updates \`AGENTS.md\`, \`CLAUDE.md\`, or \`GEMINI.md\` cleanly.
`,
        openaiYaml: `interface:
  display_name: "Setup QA Skills"
  short_description: "Configure repository QA skill conventions"
policy:
  allow_implicit_invocation: false
`,
      })
    );
    const strict = runValidator(['--root', tmp, '--strict']);
    assert.equal(strict.status, 0, strict.stdout + strict.stderr);
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
});

test('YAML parser supports block scalars, quoted strings, and nested metadata', () => {
  const tmp = createTempWorkspace();
  try {
    writeFiles(
      tmp,
      makeValidSkillFiles('qa-yaml-ok', {
        skillMd: `---
name: "qa-yaml-ok"
description: >-
  Audits complex modules and checks
  edge conditions cleanly.
license: 'MIT'
metadata:
  author:
    team: "qa-core"
---

# QA YAML OK
`,
      })
    );
    const res = runValidator(['--root', tmp, '--strict']);
    assert.equal(res.status, 0, res.stdout + res.stderr);
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
});

test('frontmatter and YAML errors exit 1 with [ERROR]', async (t) => {
  const cases = [
    {
      label: 'missing SKILL.md',
      files: () => ({
        'skills/qa-no-skill-md/agents/openai.yaml':
          'interface:\n  display_name: "X"\n  short_description: "Y"\n',
      }),
      expectPattern: /SKILL\.md/i,
    },
    {
      label: 'missing frontmatter',
      files: () =>
        makeValidSkillFiles('qa-no-fm', {
          skillMd: '# No frontmatter here\n',
        }),
      expectPattern: /frontmatter/i,
    },
    {
      label: 'unclosed frontmatter',
      files: () =>
        makeValidSkillFiles('qa-unclosed-fm', {
          skillMd: '---\nname: qa-unclosed-fm\ndescription: Audits things.\n',
        }),
      expectPattern: /frontmatter/i,
    },
    {
      label: 'malformed YAML with tab indentation',
      files: () =>
        makeValidSkillFiles('qa-yaml-tab', {
          skillMd: '---\nname: qa-yaml-tab\ndescription: Audits things.\nmetadata:\n\tkey: val\n---\n\n# Body\n',
        }),
      expectPattern: /yaml|tab/i,
    },
    {
      label: 'malformed YAML block scalar with space-then-tab indentation',
      files: () =>
        makeValidSkillFiles('qa-yaml-block-tab', {
          skillMd:
            '---\nname: qa-yaml-block-tab\ndescription: |\n  Audits things.\n  \tWith tab.\n---\n\n# Body\n',
        }),
      expectPattern: /block scalar|tab/i,
    },
    {
      label: 'unsupported YAML flow syntax',
      files: () =>
        makeValidSkillFiles('qa-yaml-flow', {
          skillMd: '---\nname: qa-yaml-flow\ndescription: [not, supported]\n---\n\n# Body\n',
        }),
      expectPattern: /yaml|unsupported/i,
    },
    {
      label: 'unsupported YAML sequence item',
      files: () =>
        makeValidSkillFiles('qa-yaml-seq', {
          skillMd: '---\nname: qa-yaml-seq\ndescription: Audits things.\nmetadata:\n  - item1\n---\n\n# Body\n',
        }),
      expectPattern: /yaml|unsupported|sequence/i,
    },
    {
      label: 'unclosed quoted string in YAML',
      files: () =>
        makeValidSkillFiles('qa-yaml-quote', {
          skillMd: '---\nname: qa-yaml-quote\ndescription: "unclosed\n---\n\n# Body\n',
        }),
      expectPattern: /yaml|quote/i,
    },
    {
      label: 'folder-to-name mismatch',
      files: () =>
        makeValidSkillFiles('qa-folder-name', {
          skillMd: '---\nname: qa-other-name\ndescription: Audits modules.\n---\n\n# Body\n',
        }),
      expectPattern: /match|parity|name/i,
    },
    {
      label: 'missing qa- prefix on non-setup skill',
      files: () => makeValidSkillFiles('audit-codebase'),
      expectPattern: /qa-.*prefix|setup-qa-skills/i,
    },
    {
      label: 'name exceeding 64 chars',
      files: () => makeValidSkillFiles('qa-' + 'a'.repeat(62)),
      expectPattern: /64/,
    },
    {
      label: 'name with consecutive hyphens --',
      files: () => makeValidSkillFiles('qa--bad'),
      expectPattern: /hyphen|--/i,
    },
    {
      label: 'name with trailing hyphen',
      files: () => makeValidSkillFiles('qa-bad-'),
      expectPattern: /hyphen/i,
    },
    {
      label: 'non-portable frontmatter key allowed-tools',
      files: () =>
        makeValidSkillFiles('qa-nonportable', {
          skillMd:
            '---\nname: qa-nonportable\ndescription: Audits code.\nallowed-tools: Bash\n---\n\n# Body\n',
        }),
      expectPattern: /allowed-tools|allowlist|non-portable/i,
    },
    {
      label: 'non-portable frontmatter key argument-hint',
      files: () =>
        makeValidSkillFiles('qa-arg-hint', {
          skillMd:
            '---\nname: qa-arg-hint\ndescription: Audits code.\nargument-hint: "[file]"\n---\n\n# Body\n',
        }),
      expectPattern: /argument-hint|allowlist|non-portable/i,
    },
    {
      label: 'description exceeding 1024 chars',
      files: () =>
        makeValidSkillFiles('qa-long-desc', {
          skillMd: `---\nname: qa-long-desc\ndescription: ${'a'.repeat(1025)}\n---\n\n# Body\n`,
        }),
      expectPattern: /1024/,
    },
    {
      label: 'description containing angle brackets < or >',
      files: () =>
        makeValidSkillFiles('qa-angle-desc', {
          skillMd:
            '---\nname: qa-angle-desc\ndescription: Audits <module> for defects.\n---\n\n# Body\n',
        }),
      expectPattern: /<|>/,
    },
    {
      label: 'empty description',
      files: () =>
        makeValidSkillFiles('qa-empty-desc', {
          skillMd: '---\nname: qa-empty-desc\ndescription: ""\n---\n\n# Body\n',
        }),
      expectPattern: /description/i,
    },
  ];

  for (const tc of cases) {
    await t.test(tc.label, () => {
      const tmp = createTempWorkspace();
      try {
        writeFiles(tmp, tc.files());
        const res = runValidator(['--root', tmp]);
        assert.equal(res.status, 1, `Expected exit 1 for ${tc.label}, got 0:\n${res.stdout}`);
        const output = res.stdout + res.stderr;
        assert.match(output, /\[ERROR\]/);
        assert.match(output, tc.expectPattern);
      } finally {
        fs.rmSync(tmp, { recursive: true, force: true });
      }
    });
  }
});

test('agents/openai.yaml presence, schema, and invocation parity errors exit 1', async (t) => {
  const cases = [
    {
      label: 'missing agents/openai.yaml',
      files: () => {
        const f = makeValidSkillFiles('qa-no-openai');
        delete f['skills/qa-no-openai/agents/openai.yaml'];
        return f;
      },
      expectPattern: /openai\.yaml/i,
    },
    {
      label: 'malformed agents/openai.yaml',
      files: () =>
        makeValidSkillFiles('qa-bad-openai-yaml', {
          openaiYaml: 'interface:\n  display_name: "unclosed\n',
        }),
      expectPattern: /openai\.yaml/i,
    },
    {
      label: 'missing interface.display_name',
      files: () =>
        makeValidSkillFiles('qa-no-display-name', {
          openaiYaml: 'interface:\n  short_description: "Short"\n',
        }),
      expectPattern: /display_name/i,
    },
    {
      label: 'missing interface.short_description',
      files: () =>
        makeValidSkillFiles('qa-no-short-desc', {
          openaiYaml: 'interface:\n  display_name: "Display"\n',
        }),
      expectPattern: /short_description/i,
    },
    {
      label: 'disable-model-invocation: true without policy.allow_implicit_invocation: false',
      files: () =>
        makeValidSkillFiles('qa-dmi-no-policy', {
          skillMd:
            '---\nname: qa-dmi-no-policy\ndescription: Audits code.\ndisable-model-invocation: true\n---\n\n# Body\n',
          openaiYaml:
            'interface:\n  display_name: "QA DMI"\n  short_description: "Audits code"\n',
        }),
      expectPattern: /allow_implicit_invocation|parity/i,
    },
    {
      label: 'policy.allow_implicit_invocation: false without disable-model-invocation: true',
      files: () =>
        makeValidSkillFiles('qa-policy-no-dmi', {
          skillMd: '---\nname: qa-policy-no-dmi\ndescription: Audits code.\n---\n\n# Body\n',
          openaiYaml:
            'interface:\n  display_name: "QA Policy"\n  short_description: "Audits code"\npolicy:\n  allow_implicit_invocation: false\n',
        }),
      expectPattern: /disable-model-invocation|parity/i,
    },
  ];

  for (const tc of cases) {
    await t.test(tc.label, () => {
      const tmp = createTempWorkspace();
      try {
        writeFiles(tmp, tc.files());
        const res = runValidator(['--root', tmp]);
        assert.equal(res.status, 1, `Expected exit 1 for ${tc.label}, got 0:\n${res.stdout}`);
        const output = res.stdout + res.stderr;
        assert.match(output, /\[ERROR\]/);
        assert.match(output, tc.expectPattern);
      } finally {
        fs.rmSync(tmp, { recursive: true, force: true });
      }
    });
  }
});

test('structural, link, TOC, banned token, and human-doc checks', async (t) => {
  await t.test('valid links, code-block ignores, 499-line skill, and 120-line ref with TOC pass', () => {
    const tmp = createTempWorkspace();
    try {
      const paddingLines = Array.from({ length: 482 }, (_, idx) => `Line ${idx + 1}.`).join('\n');
      const longRef = [
        '# Reference Guide',
        '',
        '## Table of Contents',
        '- [Section One](#section-one)',
        '',
        '## Section One',
        ...Array.from({ length: 115 }, (_, idx) => `Detail ${idx + 1}.`),
      ].join('\n');

      writeFiles(
        tmp,
        makeValidSkillFiles('qa-structural-ok', {
          skillMd: `---
name: qa-structural-ok
description: Audits modules and loads references when needed.
---

# Structural OK

See [guide](references/guide.md#section-one), [template](templates/report.md), [helper](scripts/run.mjs), [external](https://example.com), and [anchor](#structural-ok).

\`[ignored-inline](bad\\path.md)\` and \`docs/qa/context.md\`.

\`\`\`markdown
[ignored-fenced](../outside.md)
\`\`\`

${paddingLines}
`,
          extraFiles: {
            'skills/qa-structural-ok/references/guide.md': longRef,
            'skills/qa-structural-ok/templates/report.md': '# Template\n',
            'skills/qa-structural-ok/scripts/run.mjs': 'console.log("ok");\n',
          },
        })
      );

      const res = runValidator(['--root', tmp, '--strict']);
      assert.equal(res.status, 0, res.stdout + res.stderr);
    } finally {
      fs.rmSync(tmp, { recursive: true, force: true });
    }
  });

  const errorCases = [
    {
      label: 'SKILL.md with 500 lines fails < 500 line budget',
      files: () => {
        const lines = Array.from({ length: 495 }, (_, idx) => `Line ${idx + 1}`).join('\n');
        return makeValidSkillFiles('qa-too-many-lines', {
          skillMd: `---\nname: qa-too-many-lines\ndescription: Audits modules.\n---\n\n${lines}\n`,
        });
      },
      expectPattern: /500|line/i,
    },
    {
      label: 'link with backslash fails',
      files: () =>
        makeValidSkillFiles('qa-backslash-link', {
          skillMd:
            '---\nname: qa-backslash-link\ndescription: Audits modules.\n---\n\nSee [bad](references\\checklist.md).\n',
        }),
      expectPattern: /backslash|\\|link/i,
    },
    {
      label: 'link with ../ traversal fails',
      files: () =>
        makeValidSkillFiles('qa-parent-link', {
          skillMd:
            '---\nname: qa-parent-link\ndescription: Audits modules.\n---\n\nSee [bad](../GLOSSARY.md).\n',
        }),
      expectPattern: /\.\.|traversal|link/i,
    },
    {
      label: 'link outside references/templates/scripts fails',
      files: () =>
        makeValidSkillFiles('qa-root-link', {
          skillMd:
            '---\nname: qa-root-link\ndescription: Audits modules.\n---\n\nSee [bad](CHECKLIST.md).\n',
          extraFiles: { 'skills/qa-root-link/CHECKLIST.md': '# Checklist\n' },
        }),
      expectPattern: /references|templates|scripts|link/i,
    },
    {
      label: 'link more than 1 level deep inside references/ fails',
      files: () =>
        makeValidSkillFiles('qa-nested-link', {
          skillMd:
            '---\nname: qa-nested-link\ndescription: Audits modules.\n---\n\nSee [nested](references/sub/guide.md).\n',
          extraFiles: { 'skills/qa-nested-link/references/sub/guide.md': '# Nested\n' },
        }),
      expectPattern: /1-level|level|nested|link/i,
    },
    {
      label: 'broken relative link target missing on disk fails',
      files: () =>
        makeValidSkillFiles('qa-missing-target', {
          skillMd:
            '---\nname: qa-missing-target\ndescription: Audits modules.\n---\n\nSee [missing](references/nonexistent.md).\n',
        }),
      expectPattern: /missing|exist|nonexistent\.md/i,
    },
    {
      label: 'references/*.md > 100 lines without TOC fails',
      files: () =>
        makeValidSkillFiles('qa-ref-no-toc', {
          extraFiles: {
            'skills/qa-ref-no-toc/references/checklist.md':
              '# Long Ref\n\n' + Array.from({ length: 105 }, (_, i) => `Item ${i}`).join('\n') + '\n',
          },
        }),
      expectPattern: /toc|table of contents/i,
    },
    {
      label: 'banned token ${CLAUDE_PLUGIN_ROOT} fails',
      files: () =>
        makeValidSkillFiles('qa-banned-plugin-root', {
          skillMd:
            '---\nname: qa-banned-plugin-root\ndescription: Audits modules.\n---\n\nRun `${CLAUDE_PLUGIN_ROOT}/run.sh`.\n',
        }),
      expectPattern: /CLAUDE_PLUGIN_ROOT/,
    },
    {
      label: 'banned token ${CLAUDE_SKILL_DIR} fails',
      files: () =>
        makeValidSkillFiles('qa-banned-skill-dir', {
          extraFiles: {
            'skills/qa-banned-skill-dir/scripts/run.mjs': '// ${CLAUDE_SKILL_DIR}\n',
          },
        }),
      expectPattern: /CLAUDE_SKILL_DIR/,
    },
    {
      label: 'banned wildcard token ${CLAUDE_CUSTOM_VAR} fails',
      files: () =>
        makeValidSkillFiles('qa-banned-claude-custom', {
          skillMd:
            '---\nname: qa-banned-claude-custom\ndescription: Audits modules.\n---\n\nUse `${CLAUDE_CUSTOM_VAR}` path.\n',
        }),
      expectPattern: /CLAUDE_CUSTOM_VAR/,
    },
    {
      label: 'banned token $ARGUMENTS fails',
      files: () =>
        makeValidSkillFiles('qa-banned-arguments', {
          skillMd:
            '---\nname: qa-banned-arguments\ndescription: Audits modules.\n---\n\nRead $ARGUMENTS first.\n',
        }),
      expectPattern: /\$ARGUMENTS/,
    },
    {
      label: 'banned token call the Skill tool fails',
      files: () =>
        makeValidSkillFiles('qa-banned-skill-tool', {
          skillMd:
            '---\nname: qa-banned-skill-tool\ndescription: Audits modules.\n---\n\nAlways call the Skill tool with qa-other.\n',
        }),
      expectPattern: /call the Skill tool/i,
    },
    {
      label: 'banned personal harness path ~/.claude/ fails',
      files: () =>
        makeValidSkillFiles('qa-banned-home-claude', {
          skillMd:
            '---\nname: qa-banned-home-claude\ndescription: Audits modules.\n---\n\nCopy into ~/.claude/skills/.\n',
        }),
      expectPattern: /~\/\.claude\//,
    },
    {
      label: 'banned personal harness path ~/.gemini/ fails',
      files: () =>
        makeValidSkillFiles('qa-banned-home-gemini', {
          skillMd:
            '---\nname: qa-banned-home-gemini\ndescription: Audits modules.\n---\n\nCopy into ~/.gemini/config/skills/.\n',
        }),
      expectPattern: /~\/\.gemini\//,
    },
    {
      label: 'banned human doc README.md inside skill folder fails',
      files: () =>
        makeValidSkillFiles('qa-has-readme', {
          extraFiles: { 'skills/qa-has-readme/README.md': '# Human docs\n' },
        }),
      expectPattern: /README\.md/,
    },
    {
      label: 'banned human doc CHANGELOG.md inside skill folder fails',
      files: () =>
        makeValidSkillFiles('qa-has-changelog', {
          extraFiles: { 'skills/qa-has-changelog/CHANGELOG.md': '# Changes\n' },
        }),
      expectPattern: /CHANGELOG\.md/,
    },
    {
      label: 'banned human doc INSTALLATION_GUIDE.md inside skill folder fails',
      files: () =>
        makeValidSkillFiles('qa-has-install-guide', {
          extraFiles: { 'skills/qa-has-install-guide/INSTALLATION_GUIDE.md': '# Install\n' },
        }),
      expectPattern: /INSTALLATION_GUIDE\.md/,
    },
  ];

  for (const tc of errorCases) {
    await t.test(tc.label, () => {
      const tmp = createTempWorkspace();
      try {
        writeFiles(tmp, tc.files());
        const res = runValidator(['--root', tmp]);
        assert.equal(res.status, 1, `Expected exit 1 for ${tc.label}, got 0:\n${res.stdout}`);
        const output = res.stdout + res.stderr;
        assert.match(output, /\[ERROR\]/);
        assert.match(output, tc.expectPattern);
      } finally {
        fs.rmSync(tmp, { recursive: true, force: true });
      }
    });
  }
});

test('warnings remain non-blocking (exit 0) in default and --strict modes', async (t) => {
  await t.test('> 2,000 words emits [WARN] and exits 0', () => {
    const tmp = createTempWorkspace();
    try {
      const words = Array.from({ length: 2005 }, (_, i) => `word${i}`).join(' ');
      writeFiles(
        tmp,
        makeValidSkillFiles('qa-many-words', {
          skillMd: `---\nname: qa-many-words\ndescription: Audits modules for failure modes.\n---\n\n# Body\n\n${words}\n`,
        })
      );
      const res = runValidator(['--root', tmp, '--strict']);
      assert.equal(res.status, 0, res.stdout + res.stderr);
      assert.match(res.stdout + res.stderr, /\[WARN\].*2,000|2000|words/i);
    } finally {
      fs.rmSync(tmp, { recursive: true, force: true });
    }
  });

  await t.test('non-third-person description emits [WARN] and exits 0', () => {
    for (const desc of [
      'You should use this skill to check code.',
      'We analyze diffs for regressions.',
      'Audit the codebase for implicit rules.',
    ]) {
      const tmp = createTempWorkspace();
      try {
        writeFiles(
          tmp,
          makeValidSkillFiles('qa-non-third-person', {
            skillMd: `---\nname: qa-non-third-person\ndescription: ${desc}\n---\n\n# Body\n`,
          })
        );
        const res = runValidator(['--root', tmp, '--strict']);
        assert.equal(res.status, 0, res.stdout + res.stderr);
        assert.match(res.stdout + res.stderr, /\[WARN\].*third-person/i);
      } finally {
        fs.rmSync(tmp, { recursive: true, force: true });
      }
    }
  });

  await t.test('GLOSSARY.md _Avoid_ terms warn in prose but ignore frontmatter, code, canonical terms, and BUG-NNN', () => {
    const tmp = createTempWorkspace();
    try {
      // Valid prose using canonical terms, inline/fenced code, and BUG-NNN literal -> 0 warnings
      writeFiles(
        tmp,
        makeValidSkillFiles('qa-glossary-clean', {
          skillMd: `---
name: qa-glossary-clean
description: Audits modules and catches bug patterns in legacy specs.
---

# Clean Glossary Usage

Report each \`Defect\` with \`Severity\`, \`Priority\`, and \`Spec Ambiguity\` if applicable.
Write local records as BUG-NNN or \`BUG-001\`, and inspect \`weak test\` in inline code.

\`\`\`text
Never log a swallowed error or fake coverage inside code blocks.
\`\`\`
`,
        })
      );
      const cleanRes = runValidator(['--root', tmp, '--strict']);
      assert.equal(cleanRes.status, 0, cleanRes.stdout + cleanRes.stderr);
      assert.doesNotMatch(cleanRes.stdout + cleanRes.stderr, /\[WARN\]/);

      // Prose containing _Avoid_ term -> [WARN] but exits 0
      writeFiles(
        tmp,
        makeValidSkillFiles('qa-glossary-avoid', {
          skillMd: `---
name: qa-glossary-avoid
description: Audits modules for failure modes.
---

# Avoid Term In Prose

Flag any weak test or swallowed error found during inspection.
`,
        })
      );
      const warnRes = runValidator(['--root', tmp, '--strict']);
      assert.equal(warnRes.status, 0, warnRes.stdout + warnRes.stderr);
      assert.match(warnRes.stdout + warnRes.stderr, /\[WARN\].*(weak test|swallowed error)/i);
    } finally {
      fs.rmSync(tmp, { recursive: true, force: true });
    }
  });
});

test('missing evals/ coverage warns by default (exit 0) and fails under --strict (exit 1)', async (t) => {
  await t.test('missing evals/ directory', () => {
    const tmp = createTempWorkspace();
    try {
      writeFiles(tmp, makeValidSkillFiles('qa-missing-eval', { includeEval: false }));
      const def = runValidator(['--root', tmp]);
      assert.equal(def.status, 0, def.stdout + def.stderr);
      assert.match(def.stdout + def.stderr, /\[WARN\].*evals/i);

      const strict = runValidator(['--root', tmp, '--strict']);
      assert.equal(strict.status, 1);
      assert.match(strict.stdout + strict.stderr, /\[ERROR\].*evals/i);
    } finally {
      fs.rmSync(tmp, { recursive: true, force: true });
    }
  });

  await t.test('prefix-similar evals/qa-foo-bar does not satisfy skills/qa-foo', () => {
    const tmp = createTempWorkspace();
    try {
      writeFiles(tmp, {
        ...makeValidSkillFiles('qa-foo', { includeEval: false }),
        'evals/qa-foo-bar/scenario.md': '# Only covers qa-foo-bar\n',
      });
      const strict = runValidator(['--root', tmp, '--strict']);
      assert.equal(strict.status, 1);
      assert.match(strict.stdout + strict.stderr, /\[ERROR\].*qa-foo.*evals/i);
    } finally {
      fs.rmSync(tmp, { recursive: true, force: true });
    }
  });

  await t.test('CLI override flags --skills-dir, --evals-dir, --glossary work independently', () => {
    const tmp = createTempWorkspace();
    try {
      const files = makeValidSkillFiles('qa-custom-paths');
      writeFiles(tmp, files);
      const res = runValidator([
        '--strict',
        '--skills-dir',
        path.join(tmp, 'skills'),
        '--evals-dir',
        path.join(tmp, 'evals'),
        '--glossary',
        path.join(tmp, 'GLOSSARY.md'),
      ]);
      assert.equal(res.status, 0, res.stdout + res.stderr);
    } finally {
      fs.rmSync(tmp, { recursive: true, force: true });
    }
  });
});

test('purity guardrails enforce scaffolding bans, context-load budgets, and 14-skill topology lock', async (t) => {
  await t.test('banned framework scaffolding tokens fail in skill and harness contract', () => {
    const cases = [
      {
        label: 'playwright.config.ts in SKILL.md',
        extraFiles: {},
        skillBody: 'Create `playwright.config.ts` to run tests.',
        expectPattern: /playwright\.config\.ts/i,
      },
      {
        label: 'npm install in references/',
        extraFiles: {
          'skills/qa-scaffold-ban/references/checklist.md': '# Checklist\n\nRun `npm install` first.\n',
        },
        skillBody: 'Read [checklist](references/checklist.md).',
        expectPattern: /npm install/i,
      },
      {
        label: 'storageState in docs/qa-harness-contract.md',
        extraFiles: {
          'docs/qa-harness-contract.md': '# Contract\n\nSave Playwright storageState JSON.\n',
        },
        skillBody: 'Follow `docs/qa-harness-contract.md`.',
        expectPattern: /storageState/,
      },
    ];

    for (const tc of cases) {
      const tmp = createTempWorkspace();
      try {
        writeFiles(
          tmp,
          makeValidSkillFiles('qa-scaffold-ban', {
            skillMd: `---\nname: qa-scaffold-ban\ndescription: Audits modules for defects.\n---\n\n# Body\n\n${tc.skillBody}\n`,
            extraFiles: tc.extraFiles,
          })
        );
        const res = runValidator(['--root', tmp, '--strict']);
        assert.equal(res.status, 1, `Expected exit 1 for ${tc.label}`);
        assert.match(res.stdout + res.stderr, /\[ERROR\]/);
        assert.match(res.stdout + res.stderr, tc.expectPattern);
      } finally {
        fs.rmSync(tmp, { recursive: true, force: true });
      }
    }
  });

  await t.test('context-load budgets enforce AGENTS.md <= 45 lines and description caps', () => {
    const longAgents = Array.from({ length: 46 }, (_, i) => `Line ${i + 1}`).join('\n');
    const tooManyWordsDesc = Array.from({ length: 26 }, (_, i) => `w${i}`).join(' ');
    const userOnlyTriggerDesc = 'Designs test cases. Use when writing suites.';

    const tmpAgents = createTempWorkspace();
    try {
      writeFiles(
        tmpAgents,
        makeValidSkillFiles('qa-agents-budget', {
          extraFiles: { 'AGENTS.md': `${longAgents}\n` },
        })
      );
      const res = runValidator(['--root', tmpAgents, '--strict']);
      assert.equal(res.status, 1);
      assert.match(res.stdout + res.stderr, /AGENTS\.md.*45/);
    } finally {
      fs.rmSync(tmpAgents, { recursive: true, force: true });
    }

    const tmpModelDesc = createTempWorkspace();
    try {
      writeFiles(
        tmpModelDesc,
        makeValidSkillFiles('qa-model-desc-budget', {
          skillMd: `---\nname: qa-model-desc-budget\ndescription: ${tooManyWordsDesc}\n---\n\n# Body\n`,
        })
      );
      const res = runValidator(['--root', tmpModelDesc, '--strict']);
      assert.equal(res.status, 1);
      assert.match(res.stdout + res.stderr, /Model-invoked description.*25/);
    } finally {
      fs.rmSync(tmpModelDesc, { recursive: true, force: true });
    }

    const tmpUserTrigger = createTempWorkspace();
    try {
      writeFiles(
        tmpUserTrigger,
        makeValidSkillFiles('qa-user-trigger', {
          skillMd: `---\nname: qa-user-trigger\ndescription: ${userOnlyTriggerDesc}\ndisable-model-invocation: true\n---\n\n# Body\n`,
          openaiYaml:
            'interface:\n  display_name: "QA User Trigger"\n  short_description: "Designs test cases"\npolicy:\n  allow_implicit_invocation: false\n',
        })
      );
      const res = runValidator(['--root', tmpUserTrigger, '--strict']);
      assert.equal(res.status, 1);
      assert.match(res.stdout + res.stderr, /trigger clauses/i);
    } finally {
      fs.rmSync(tmpUserTrigger, { recursive: true, force: true });
    }
  });

  await t.test('14-skill topology lock fails --strict when scope-and-purity.md exists with unexpected skill', () => {
    const tmp = createTempWorkspace();
    try {
      writeFiles(
        tmp,
        makeValidSkillFiles('qa-fifteenth-skill', {
          extraFiles: {
            'docs/agents/scope-and-purity.md': '# Scope & Purity\n',
          },
        })
      );
      const res = runValidator(['--root', tmp, '--strict']);
      assert.equal(res.status, 1);
      assert.match(res.stdout + res.stderr, /14-skill topology lock.*qa-fifteenth-skill/);
    } finally {
      fs.rmSync(tmp, { recursive: true, force: true });
    }
  });
});





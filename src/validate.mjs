#!/usr/bin/env node
// Validates sources and dist. Exits 1 and prints file + reason for every failure.
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import {
  REPO_ROOT, readText, readJson, listFiles, parseFrontmatter, extractHeadings, flattenTokens,
  REQUIRED_STATES, PATTERN_SECTIONS, SKILL_OUTPUT_SECTIONS, CORE_RULE_SECTIONS, compareStrings,
  sectionText, contrastRatio, validateSchema,
} from './lib.mjs';
import { buildAll } from './build-context.mjs';

export const REQUIRED_FILES = [
  'manifest.json',
  'package.json',
  'README.md',
  'CHANGELOG.md',
  'core/ui-rules.md',
  'core/anti-patterns.md',
  'skill/SKILL.md',
  'tokens/tokens.json',
  'schemas/ui-spec.schema.json',
  'src/build-context.mjs',
  'src/validate.mjs',
  'src/prepare-release.mjs',
];

export const REQUIRED_PATTERNS = [
  'dashboard', 'data-table', 'form', 'search-and-filter', 'detail-page', 'settings', 'authentication',
  'onboarding', 'pricing', 'marketing-landing', 'file-management', 'notifications', 'activity-feed',
  'checkout', 'empty-and-error-states',
];

const SKILL_STEPS = [
  /Step 1: Parse the brief/,
  /Step 2: Pick the UI pattern/,
  /Step 3: Build the information architecture/,
  /Step 4: Specify tokens, layout, components, and states/,
  /Step 5: Write the minimal working implementation/,
  /Step 6: Run QA and report failures/,
];

const REQUIRED_TOKEN_GROUPS = ['spacing', 'radius', 'color', 'typography', 'elevation', 'breakpoint', 'motion', 'focus'];
const REQUIRED_SCHEMA_FIELDS = [
  'goal', 'audience', 'platform', 'viewport', 'stack', 'tokens', 'layout', 'components', 'states', 'constraints', 'acceptance',
];
const SEMVER = /^\d+\.\d+\.\d+(?:-[0-9A-Za-z.-]+)?(?:\+[0-9A-Za-z.-]+)?$/;
const ID = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

/**
 * Run all checks against a repository root.
 * @param {string} root
 * @param {{ checkDist?: boolean }} [options]
 * @returns {{ file: string, message: string }[]} failures; empty means valid
 */
export function validate(root = REPO_ROOT, { checkDist = true } = {}) {
  const errors = [];
  const fail = (file, message) => errors.push({ file, message });
  const has = (rel) => existsSync(join(root, rel));

  // 1. Required files
  for (const file of REQUIRED_FILES) if (!has(file)) fail(file, 'required file is missing');

  // 2. JSON files parse
  const json = {};
  for (const file of ['manifest.json', 'package.json', 'tokens/tokens.json', 'schemas/ui-spec.schema.json']) {
    if (!has(file)) continue;
    try {
      json[file] = readJson(join(root, file));
    } catch (err) {
      fail(file, `invalid JSON: ${err.message}`);
    }
  }

  // 3. Version format and agreement
  const manifest = json['manifest.json'];
  const pkg = json['package.json'];
  if (manifest) {
    if (!SEMVER.test(String(manifest.version))) fail('manifest.json', `version "${manifest.version}" is not semver`);
    if (pkg && pkg.version !== manifest.version) {
      fail('package.json', `version "${pkg.version}" does not match manifest.json "${manifest.version}"`);
    }
    if (has('CHANGELOG.md') && !readText(join(root, 'CHANGELOG.md')).includes(`## [${manifest.version}]`)) {
      fail('CHANGELOG.md', `no "## [${manifest.version}]" entry`);
    }
  }

  // 4. Markdown: non-empty, heading levels, frontmatter
  const markdownFiles = [
    ...listFiles(root, 'core', '.md'),
    ...listFiles(root, 'knowledge', '.md'),
    ...listFiles(root, 'skill', '.md'),
    ...listFiles(root, 'docs', '.md'),
  ];
  const parsed = new Map();
  for (const file of markdownFiles) {
    const text = readText(join(root, file));
    let fm;
    try {
      fm = parseFrontmatter(text);
    } catch (err) {
      fail(file, err.message);
      continue;
    }
    parsed.set(file, fm);
    if (!fm.body.trim()) {
      fail(file, 'markdown file is empty');
      continue;
    }
    const headings = extractHeadings(fm.body);
    const h1 = headings.filter((h) => h.level === 1);
    if (h1.length !== 1) fail(file, `expected exactly one h1, found ${h1.length}`);
    if (headings.length && headings[0].level !== 1) fail(file, `first heading must be h1, found h${headings[0].level} "${headings[0].text}"`);
    for (let i = 1; i < headings.length; i++) {
      const prev = headings[i - 1].level;
      const cur = headings[i].level;
      if (cur > prev + 1) fail(file, `heading level skips from h${prev} to h${cur} at line ${headings[i].line} ("${headings[i].text}")`);
    }
  }

  // 5. Knowledge cards: frontmatter, unique ids, stable file names, required sections and states
  const ids = new Map();
  const antiPatternIds = new Set();
  if (parsed.has('core/anti-patterns.md')) {
    for (const h of extractHeadings(parsed.get('core/anti-patterns.md').body)) if (h.level === 2) antiPatternIds.add(h.text);
  }
  for (const file of [...listFiles(root, 'core', '.md'), ...listFiles(root, 'knowledge', '.md')]) {
    const fm = parsed.get(file);
    if (!fm) continue;
    if (!fm.hasFrontmatter) {
      fail(file, 'missing frontmatter');
      continue;
    }
    const { id, title } = fm.data;
    if (!id) fail(file, 'frontmatter "id" is missing');
    else if (!ID.test(id)) fail(file, `frontmatter id "${id}" must be lowercase kebab-case`);
    else if (ids.has(id)) fail(file, `duplicate id "${id}" (also in ${ids.get(id)})`);
    else ids.set(id, file);
    if (!title) fail(file, 'frontmatter "title" is missing');
    for (const key of ['tags', 'applies_to']) {
      if (fm.data[key] !== undefined && !Array.isArray(fm.data[key])) fail(file, `frontmatter "${key}" must be a list`);
    }
    if (fm.data.priority && !['high', 'medium', 'low'].includes(fm.data.priority)) {
      fail(file, `frontmatter priority "${fm.data.priority}" must be high, medium, or low`);
    }
  }

  const patternFiles = listFiles(root, 'knowledge/patterns', '.md');
  const patternIds = new Set();
  for (const file of patternFiles) {
    const fm = parsed.get(file);
    if (!fm || !fm.hasFrontmatter) continue;
    const base = file.split('/').pop().replace(/\.md$/, '');
    if (fm.data.id && fm.data.id !== base) fail(file, `id "${fm.data.id}" must match file name "${base}"`);
    patternIds.add(fm.data.id);
    const h2 = extractHeadings(fm.body).filter((h) => h.level === 2).map((h) => h.text);
    for (const sectionName of PATTERN_SECTIONS) {
      if (!h2.includes(sectionName)) fail(file, `missing required section "## ${sectionName}"`);
    }
    const statesBody = sectionText(fm.body, 'States');
    if (statesBody !== null) {
      for (const state of REQUIRED_STATES) {
        if (!new RegExp(`^\\|\\s*${state}\\s*\\|`, 'm').test(statesBody)) fail(file, `States table missing "${state}" row`);
      }
    }
    const checklist = sectionText(fm.body, 'Acceptance checklist');
    if (checklist !== null && !/^- \[ \] /m.test(checklist)) fail(file, 'Acceptance checklist has no "- [ ]" items');
    for (const ap of fm.data.anti_patterns || []) {
      if (antiPatternIds.size && !antiPatternIds.has(ap)) fail(file, `anti_patterns references unknown id "${ap}" (not in core/anti-patterns.md)`);
    }
  }
  for (const id of REQUIRED_PATTERNS) {
    if (patternFiles.length && !patternIds.has(id)) fail(`knowledge/patterns/${id}.md`, `required pattern "${id}" is missing`);
  }

  // 6. Skill: six steps and four output sections
  const skill = parsed.get('skill/SKILL.md');
  if (skill) {
    SKILL_STEPS.forEach((re, i) => {
      if (!re.test(skill.body)) fail('skill/SKILL.md', `missing Step ${i + 1} (${re.source})`);
    });
    const block = /```text\n([\s\S]*?)```/.exec(skill.body);
    const declared = block ? block[1].split('\n').map((l) => l.trim()).filter(Boolean) : [];
    if (JSON.stringify(declared) !== JSON.stringify(SKILL_OUTPUT_SECTIONS)) {
      fail('skill/SKILL.md', `output format block must list exactly ${SKILL_OUTPUT_SECTIONS.join(', ')}`);
    }
    if (!/at most 3 questions/i.test(skill.body)) fail('skill/SKILL.md', 'must limit clarifying questions to at most 3');
  }

  // 7. Core rules: required sections
  const rules = parsed.get('core/ui-rules.md');
  if (rules) {
    const h2 = extractHeadings(rules.body).filter((h) => h.level === 2).map((h) => h.text);
    for (const name of CORE_RULE_SECTIONS) if (!h2.includes(name)) fail('core/ui-rules.md', `missing required section "## ${name}"`);
    const states = sectionText(rules.body, 'States') || '';
    for (const state of REQUIRED_STATES) {
      if (!new RegExp(`\\b${state}\\b`).test(states)) fail('core/ui-rules.md', `States section does not cover "${state}"`);
    }
  }

  // 8. Tokens
  const tokens = json['tokens/tokens.json'];
  let flat = null;
  if (tokens) {
    for (const group of REQUIRED_TOKEN_GROUPS) if (!(group in tokens)) fail('tokens/tokens.json', `missing token group "${group}"`);
    try {
      flat = flattenTokens(tokens);
    } catch (err) {
      fail('tokens/tokens.json', err.message);
    }
    if (flat) {
      for (const key of ['spacing.4', 'color.text', 'color.accent', 'color.focus', 'typography.size.md', 'typography.family.sans', 'focus.ring-width', 'focus.ring-color']) {
        if (!(key in flat)) fail('tokens/tokens.json', `missing token "${key}"`);
      }
    }
  }

  // 8b. Color contrast: every text and status color meets contrast.text on every background it may sit on.
  if (flat) {
    const minText = Number(flat['contrast.text'] ?? 4.5);
    const minUi = Number(flat['contrast.ui'] ?? 3);
    const backgrounds = Object.keys(flat).filter((k) => /^color\.(bg|surface|surface-subtle|[a-z]+-subtle)$/.test(k));
    const foregrounds = ['color.text', 'color.text-muted', 'color.accent', 'color.accent-hover', 'color.danger', 'color.warning', 'color.success'];
    const hex = (k) => (/^#[0-9a-f]{6}$/i.test(String(flat[k])) ? String(flat[k]) : null);
    for (const fg of foregrounds.filter(hex)) {
      for (const bg of backgrounds.filter(hex)) {
        const ratio = contrastRatio(hex(fg), hex(bg));
        if (ratio < minText) fail('tokens/tokens.json', `${fg} on ${bg} is ${ratio.toFixed(2)}:1, below ${minText}:1`);
      }
    }
    for (const [fg, bg, min] of [['color.accent-contrast', 'color.accent', minText], ['color.border-strong', 'color.bg', minUi], ['color.focus', 'color.bg', minUi]]) {
      if (hex(fg) && hex(bg)) {
        const ratio = contrastRatio(hex(fg), hex(bg));
        if (ratio < min) fail('tokens/tokens.json', `${fg} on ${bg} is ${ratio.toFixed(2)}:1, below ${min}:1`);
      }
    }
  }

  // 9. Schema
  const schema = json['schemas/ui-spec.schema.json'];
  if (schema) {
    const props = schema.properties || {};
    const required = schema.required || [];
    for (const field of REQUIRED_SCHEMA_FIELDS) {
      if (!(field in props)) fail('schemas/ui-spec.schema.json', `missing property "${field}"`);
      if (!required.includes(field)) fail('schemas/ui-spec.schema.json', `"${field}" is not in required`);
    }
    const stateReq = props.states?.required || [];
    for (const state of REQUIRED_STATES) {
      if (!stateReq.includes(state)) fail('schemas/ui-spec.schema.json', `states.required is missing "${state}"`);
    }
  }

  // 9b. Example specs match the schema, and reference real patterns and tokens.
  if (schema) {
    for (const file of listFiles(root, 'examples', '.spec.json')) {
      let spec;
      try {
        spec = readJson(join(root, file));
      } catch (err) {
        fail(file, `invalid JSON: ${err.message}`);
        continue;
      }
      for (const msg of validateSchema(schema, spec)) fail(file, `schema: ${msg}`);
      if (spec.pattern && patternIds.size && !patternIds.has(spec.pattern)) fail(file, `pattern "${spec.pattern}" is not a knowledge/patterns id`);
      if (flat) for (const key of Object.keys(spec.tokens || {})) if (!(key in flat)) fail(file, `token override "${key}" is not in tokens/tokens.json`);
    }
  }

  // 10. Default values in Markdown must come from tokens, not be hard-coded where a token exists.
  if (flat) {
    const pxTokens = new Map();
    for (const [k, v] of Object.entries(flat)) {
      if (/^(spacing|radius|breakpoint|size|focus)\./.test(k) && /^\d+px$/.test(String(v))) {
        if (!pxTokens.has(v)) pxTokens.set(v, k);
      }
    }
    for (const file of [...listFiles(root, 'core', '.md'), 'skill/SKILL.md'].filter((f) => parsed.has(f))) {
      const body = stripCode(parsed.get(file).body);
      for (const m of body.matchAll(/(?<![\w{.×x-])(\d+px)(?![\w}])/g)) {
        if (pxTokens.has(m[1])) fail(file, `hard-coded "${m[1]}"; use {{${pxTokens.get(m[1])}}}`);
      }
    }
  }

  // 11. dist is current
  if (checkDist && errors.length === 0) {
    try {
      const { files } = buildAll(root);
      for (const path of [...files.keys()].sort(compareStrings)) {
        const abs = join(root, path);
        if (!existsSync(abs)) fail(path, 'missing; run npm run build');
        else if (readFileSync(abs, 'utf8') !== files.get(path)) fail(path, 'out of date with sources; run npm run build');
      }
      const expected = new Set(files.keys());
      for (const path of listFiles(root, 'dist')) if (!expected.has(path)) fail(path, 'stale file not produced by the build; run npm run build');
    } catch (err) {
      fail('dist', `build failed during validation: ${err.message}`);
    }
  }

  return errors;
}

function stripCode(body) {
  return body.replace(/```[\s\S]*?```/g, '').replace(/`[^`\n]*`/g, '');
}

if (import.meta.url === pathToFileURL(process.argv[1] || '').href) {
  const errors = validate();
  if (errors.length) {
    console.error(`validate: ${errors.length} problem(s)`);
    for (const e of errors) console.error(`  ${e.file}: ${e.message}`);
    process.exit(1);
  }
  console.log('validate: all checks passed');
}

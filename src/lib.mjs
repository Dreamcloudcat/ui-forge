// Shared helpers for build, validate, and release. Node.js built-ins only.
import { readFileSync, readdirSync, statSync, existsSync } from 'node:fs';
import { join, relative, sep, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createHash } from 'node:crypto';

export const REPO_ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');

export const REQUIRED_STATES = [
  'loading', 'empty', 'populated', 'error', 'disabled', 'success', 'focus', 'mobile',
];

export const PATTERN_SECTIONS = [
  'When to use',
  'Primary user tasks',
  'Information hierarchy',
  'Recommended layout',
  'Components',
  'Core interactions',
  'States',
  'Mobile',
  'Keyboard and accessibility',
  'Anti-patterns',
  'Acceptance checklist',
];

export const SKILL_OUTPUT_SECTIONS = ['## UI brief', '## Design spec', '## Implementation', '## QA'];

export const CORE_RULE_SECTIONS = ['Structure', 'Visual', 'States', 'Responsive', 'Code', 'Quality gates'];

/** Read a UTF-8 text file with normalized line endings. */
export function readText(path) {
  return readFileSync(path, 'utf8').replace(/\r\n?/g, '\n');
}

export function readJson(path) {
  return JSON.parse(readText(path));
}

/** Byte-wise path comparison so order never depends on locale or filesystem. */
export function compareStrings(a, b) {
  return a < b ? -1 : a > b ? 1 : 0;
}

const IGNORED_NAMES = new Set(['.DS_Store', '.git', 'node_modules', 'Thumbs.db']);

/** Recursively list files under dir with a given extension, sorted, as POSIX paths relative to root. */
export function listFiles(root, dir, ext) {
  const abs = join(root, dir);
  if (!existsSync(abs)) return [];
  const out = [];
  const walk = (current) => {
    for (const name of readdirSync(current).sort(compareStrings)) {
      if (IGNORED_NAMES.has(name)) continue;
      const full = join(current, name);
      if (statSync(full).isDirectory()) walk(full);
      else if (!ext || name.endsWith(ext)) out.push(relative(root, full).split(sep).join('/'));
    }
  };
  walk(abs);
  return out.sort(compareStrings);
}

/**
 * Parse a leading YAML frontmatter block. Supports the subset used in this repo:
 * `key: value`, `key: [a, b]`, quoted strings. Returns { data, body, hasFrontmatter }.
 */
export function parseFrontmatter(text) {
  const match = /^---\n([\s\S]*?)\n---\n?/.exec(text);
  if (!match) return { data: {}, body: text, hasFrontmatter: false };
  const data = {};
  for (const line of match[1].split('\n')) {
    if (!line.trim() || line.trim().startsWith('#')) continue;
    const kv = /^([A-Za-z0-9_-]+):\s*(.*)$/.exec(line);
    if (!kv) throw new Error(`Unsupported frontmatter line: "${line}"`);
    const [, key, raw] = kv;
    data[key] = parseScalarOrList(raw.trim());
  }
  return { data, body: text.slice(match[0].length), hasFrontmatter: true };
}

function parseScalarOrList(raw) {
  if (raw.startsWith('[') && raw.endsWith(']')) {
    const inner = raw.slice(1, -1).trim();
    return inner ? inner.split(',').map((s) => unquote(s.trim())) : [];
  }
  return unquote(raw);
}

function unquote(s) {
  if ((s.startsWith('"') && s.endsWith('"')) || (s.startsWith("'") && s.endsWith("'"))) return s.slice(1, -1);
  return s;
}

/** Return headings outside fenced code blocks: [{ level, text, line }]. */
export function extractHeadings(markdown) {
  const headings = [];
  let inFence = false;
  markdown.split('\n').forEach((line, i) => {
    if (/^\s*(```|~~~)/.test(line)) inFence = !inFence;
    if (inFence) return;
    const m = /^(#{1,6})\s+(.+?)\s*#*\s*$/.exec(line);
    if (m) headings.push({ level: m[1].length, text: m[2], line: i + 1 });
  });
  return headings;
}

/** Flatten DTCG-style tokens into { 'color.accent': '#1f5fbf', ... }, resolving {alias} references. */
export function flattenTokens(tokens) {
  const flat = {};
  const walk = (node, path) => {
    if (node && typeof node === 'object' && '$value' in node) {
      flat[path.join('.')] = node.$value;
      return;
    }
    for (const key of Object.keys(node).sort(compareStrings)) {
      if (key.startsWith('$')) continue;
      const child = node[key];
      if (child && typeof child === 'object') walk(child, [...path, key]);
    }
  };
  walk(tokens, []);
  const resolve = (value, seen) => {
    if (typeof value !== 'string') return value;
    const alias = /^\{([^}]+)\}$/.exec(value);
    if (!alias) return value;
    const target = alias[1];
    if (seen.has(target)) throw new Error(`Circular token alias: ${[...seen, target].join(' -> ')}`);
    if (!(target in flat)) throw new Error(`Unknown token alias {${target}}`);
    return resolve(flat[target], new Set([...seen, target]));
  };
  for (const key of Object.keys(flat)) flat[key] = resolve(flat[key], new Set([key]));
  return flat;
}

/** Replace {{token.path}} with resolved values. Throws on unknown tokens. */
export function substituteTokens(text, flat, file) {
  return text.replace(/\{\{\s*([A-Za-z0-9_.-]+)\s*\}\}/g, (_, key) => {
    if (!(key in flat)) throw new Error(`${file}: unknown token {{${key}}}`);
    return String(flat[key]);
  });
}

export function sha256(data) {
  return createHash('sha256').update(data).digest('hex');
}

export function slugify(text) {
  return text.toLowerCase().replace(/[^a-z0-9\s-]/g, '').trim().replace(/\s+/g, '-');
}

/** CSS custom property name for a flat token key: 'typography.size.md' -> '--typography-size-md'. */
export function cssVarName(key) {
  return `--${key.replace(/\./g, '-')}`;
}

/** Render flat tokens as a :root block of CSS custom properties, plus the reduced-motion override. */
export function tokensToCss(flat, version) {
  const keys = Object.keys(flat).sort(compareStrings);
  const lines = keys.map((k) => `  ${cssVarName(k)}: ${flat[k]};`);
  const motion = keys.filter((k) => k.startsWith('motion.duration.'));
  const reduced = flat['motion.reduced.duration'] ?? '0ms';
  return [
    `/* UI Forge v${version} design tokens. Generated from tokens/tokens.json by src/build-context.mjs. Do not edit. */`,
    ':root {',
    ...lines,
    '}',
    '',
    '@media (prefers-reduced-motion: reduce) {',
    '  :root {',
    ...motion.map((k) => `    ${cssVarName(k)}: ${reduced};`),
    '  }',
    '}',
    '',
  ].join('\n');
}

/** WCAG 2.x contrast ratio between two #rrggbb colors. */
export function contrastRatio(a, b) {
  const lum = (hex) => {
    const m = /^#([0-9a-f]{6})$/i.exec(hex);
    if (!m) throw new Error(`contrastRatio needs #rrggbb, got "${hex}"`);
    const [r, g, bl] = [0, 2, 4].map((i) => parseInt(m[1].slice(i, i + 2), 16) / 255)
      .map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
    return 0.2126 * r + 0.7152 * g + 0.0722 * bl;
  };
  const [hi, lo] = [lum(a), lum(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

/**
 * Validate data against the JSON Schema subset used in schemas/: type, enum, required, properties,
 * additionalProperties (false or schema), items, minItems, uniqueItems, minLength, minimum, $ref to #/$defs.
 * Returns a list of "path: message" strings.
 */
export function validateSchema(schema, data, root = schema, path = '$') {
  if (schema.$ref) {
    const m = /^#\/\$defs\/(.+)$/.exec(schema.$ref);
    if (!m || !root.$defs?.[m[1]]) return [`${path}: unresolvable $ref ${schema.$ref}`];
    return validateSchema(root.$defs[m[1]], data, root, path);
  }
  const errors = [];
  const typeOf = (v) => (v === null ? 'null' : Array.isArray(v) ? 'array' : Number.isInteger(v) ? 'integer' : typeof v);
  if (schema.type) {
    const types = [].concat(schema.type);
    const actual = typeOf(data);
    const ok = types.some((t) => t === actual || (t === 'number' && actual === 'integer'));
    if (!ok) return [`${path}: expected ${types.join(' or ')}, got ${actual}`];
  }
  if (schema.enum && !schema.enum.includes(data)) errors.push(`${path}: "${data}" is not one of ${schema.enum.join(', ')}`);
  if (typeof data === 'string' && schema.minLength && data.length < schema.minLength) {
    errors.push(`${path}: shorter than ${schema.minLength} characters`);
  }
  if (typeof data === 'number' && schema.minimum !== undefined && data < schema.minimum) {
    errors.push(`${path}: ${data} is below minimum ${schema.minimum}`);
  }
  if (Array.isArray(data)) {
    if (schema.minItems && data.length < schema.minItems) errors.push(`${path}: needs at least ${schema.minItems} item(s)`);
    if (schema.uniqueItems && new Set(data.map((d) => JSON.stringify(d))).size !== data.length) errors.push(`${path}: items are not unique`);
    if (schema.items) data.forEach((item, i) => errors.push(...validateSchema(schema.items, item, root, `${path}[${i}]`)));
  }
  if (data && typeof data === 'object' && !Array.isArray(data)) {
    for (const key of schema.required || []) if (!(key in data)) errors.push(`${path}: missing required "${key}"`);
    const props = schema.properties || {};
    for (const [key, value] of Object.entries(data)) {
      if (key in props) errors.push(...validateSchema(props[key], value, root, `${path}.${key}`));
      else if (schema.additionalProperties === false) errors.push(`${path}: unknown property "${key}"`);
      else if (schema.additionalProperties && typeof schema.additionalProperties === 'object') {
        errors.push(...validateSchema(schema.additionalProperties, value, root, `${path}.${key}`));
      }
    }
  }
  return errors;
}

/** Text of a "## name" section until the next h2, or null if absent. Ignores headings inside code fences. */
export function sectionText(body, name) {
  const lines = body.split('\n');
  let inFence = false;
  let start = -1;
  for (let i = 0; i < lines.length; i++) {
    if (/^\s*(```|~~~)/.test(lines[i])) inFence = !inFence;
    if (inFence) continue;
    if (/^## /.test(lines[i])) {
      if (start !== -1) return lines.slice(start, i).join('\n');
      if (lines[i].slice(3).trim() === name) start = i + 1;
    }
  }
  return start === -1 ? null : lines.slice(start).join('\n');
}

/** Parse the first pipe table in a Markdown snippet into an array of row objects keyed by header text. */
export function parseTable(markdown) {
  const rows = markdown.split('\n').filter((l) => /^\s*\|.*\|\s*$/.test(l));
  if (rows.length < 2) return [];
  const cells = (line) => line.trim().replace(/^\||\|$/g, '').split(/(?<!\\)\|/).map((c) => c.trim().replace(/\\\|/g, '|'));
  const header = cells(rows[0]);
  return rows.slice(2).map((r) => Object.fromEntries(cells(r).map((c, i) => [header[i] ?? `col${i}`, c])));
}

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

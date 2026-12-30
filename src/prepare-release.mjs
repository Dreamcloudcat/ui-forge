#!/usr/bin/env node
// Builds release/ui-forge-v<version>/ plus a zip and its sha256 file.
// Usage: node src/prepare-release.mjs [--out <dir>] [--skip-zip]
import { cpSync, mkdirSync, rmSync, writeFileSync, readFileSync, existsSync, utimesSync } from 'node:fs';
import { join } from 'node:path';
import { spawnSync } from 'node:child_process';
import { pathToFileURL } from 'node:url';
import { REPO_ROOT, listFiles, sha256, compareStrings } from './lib.mjs';
import { writeBuild } from './build-context.mjs';
import { validate } from './validate.mjs';

export const RELEASE_ENTRIES = [
  { from: 'dist/ui-knowledge.md', to: 'ui-knowledge.md' },
  { from: 'dist/ui-skill.md', to: 'ui-skill.md' },
  { from: 'dist/tokens.css', to: 'tokens.css' },
  { from: 'knowledge', to: 'knowledge' },
  { from: 'skill', to: 'skill' },
  { from: 'core', to: 'core' },
  { from: 'dist/adapters', to: 'adapters' },
  { from: 'schemas', to: 'schemas' },
  { from: 'tokens', to: 'tokens' },
  { from: 'examples', to: 'examples' },
  { from: 'manifest.json', to: 'manifest.json' },
  { from: 'README.md', to: 'README.md' },
  { from: 'CHANGELOG.md', to: 'CHANGELOG.md' },
  { from: 'LICENSE', to: 'LICENSE', optional: true },
];

export const REQUIRED_RELEASE_FILES = [
  'ui-knowledge.md', 'ui-skill.md', 'knowledge', 'skill', 'adapters', 'schemas', 'tokens', 'README.md', 'CHANGELOG.md',
];

// Fixed mtime (2000-01-01T00:00:00Z) so zip bytes do not depend on when files were copied.
const FIXED_TIME = new Date(Date.UTC(2000, 0, 1));

/**
 * @param {{ root?: string, outDir?: string, zip?: boolean }} options
 * @returns {{ name: string, dir: string, zipPath: string|null, shaPath: string|null, files: string[] }}
 */
export function prepareRelease({ root = REPO_ROOT, outDir, zip = true } = {}) {
  const { manifest } = writeBuild(root);
  const errors = validate(root);
  if (errors.length) {
    throw new Error(`validation failed:\n${errors.map((e) => `  ${e.file}: ${e.message}`).join('\n')}`);
  }

  const name = `${manifest.name}-v${manifest.version}`;
  const base = outDir || join(root, 'release');
  const dir = join(base, name);
  rmSync(dir, { recursive: true, force: true });
  mkdirSync(dir, { recursive: true });

  for (const entry of RELEASE_ENTRIES) {
    const src = join(root, entry.from);
    if (!existsSync(src)) {
      if (entry.optional) continue;
      throw new Error(`release source missing: ${entry.from}`);
    }
    cpSync(src, join(dir, entry.to), { recursive: true, filter: (p) => !p.endsWith('.DS_Store') });
  }

  const files = listFiles(dir, '.');
  const checksums = files.map((f) => `${sha256(readFileSync(join(dir, f)))}  ${f}`).join('\n');
  writeFileSync(join(dir, 'SHA256SUMS'), `${checksums}\n`);
  const allFiles = listFiles(dir, '.');

  let zipPath = null;
  let shaPath = null;
  if (zip) {
    for (const f of allFiles) utimesSync(join(dir, f), FIXED_TIME, FIXED_TIME);
    zipPath = join(dir, `${name}.zip`);
    shaPath = `${zipPath}.sha256`;
    rmSync(zipPath, { force: true });
    // -X drops extra attributes, -D omits directory entries; sorted names keep order stable.
    const args = ['-q', '-X', '-D', zipPath, ...allFiles.map((f) => join(name, f)).sort(compareStrings)];
    const result = spawnSync('zip', args, { cwd: base, encoding: 'utf8' });
    if (result.error) throw new Error(`zip not available: ${result.error.message}`);
    if (result.status !== 0) throw new Error(`zip failed: ${result.stderr || result.stdout}`);
    writeFileSync(shaPath, `${sha256(readFileSync(zipPath))}  ${name}.zip\n`);
  }

  return { name, dir, zipPath, shaPath, files: allFiles };
}

function parseArgs(argv) {
  const opts = { zip: true };
  for (let i = 0; i < argv.length; i++) {
    if (argv[i] === '--out') opts.outDir = argv[++i];
    else if (argv[i] === '--skip-zip') opts.zip = false;
    else throw new Error(`unknown argument: ${argv[i]}`);
  }
  return opts;
}

if (import.meta.url === pathToFileURL(process.argv[1] || '').href) {
  try {
    const r = prepareRelease(parseArgs(process.argv.slice(2)));
    console.log(`Release ${r.name}: ${r.files.length} files`);
    console.log(`  dir:    ${r.dir}`);
    if (r.zipPath) {
      console.log(`  zip:    ${r.zipPath}`);
      console.log(`  sha256: ${r.shaPath}`);
      console.log(`  ${readFileSync(r.shaPath, 'utf8').trim()}`);
    }
  } catch (err) {
    console.error(`release:prepare failed: ${err.message}`);
    process.exit(1);
  }
}

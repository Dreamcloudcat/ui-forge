import { cpSync, mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { REPO_ROOT } from './lib.mjs';

const COPY = ['manifest.json', 'package.json', 'README.md', 'CHANGELOG.md', 'LICENSE', 'core', 'knowledge', 'skill', 'adapters', 'tokens', 'schemas', 'src', 'docs', 'examples', 'site'];

/** Copy the repository sources into a fresh temp directory. Caller must call cleanup(). */
export function makeFixture() {
  const root = mkdtempSync(join(tmpdir(), 'ui-forge-test-'));
  for (const entry of COPY) cpSync(join(REPO_ROOT, entry), join(root, entry), { recursive: true });
  return { root, cleanup: () => rmSync(root, { recursive: true, force: true }) };
}

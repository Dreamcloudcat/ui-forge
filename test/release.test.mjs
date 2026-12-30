import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { spawnSync } from 'node:child_process';
import { prepareRelease, REQUIRED_RELEASE_FILES } from '../src/prepare-release.mjs';
import { sha256 } from '../src/lib.mjs';
import { makeFixture } from '../src/fixture.mjs';

const hasZip = spawnSync('zip', ['-v']).status === 0;

test('release package contains required files', (t) => {
  const { root, cleanup } = makeFixture();
  t.after(cleanup);
  const r = prepareRelease({ root, zip: false });
  assert.equal(r.name, 'ui-forge-v0.2.0');
  for (const entry of REQUIRED_RELEASE_FILES) assert.ok(existsSync(join(r.dir, entry)), `${entry} missing from release`);
  for (const p of ['knowledge/patterns/checkout.md', 'adapters/claude/ui-forge/SKILL.md', 'adapters/cursor/.cursor/rules/ui-forge.mdc']) {
    assert.ok(existsSync(join(r.dir, p)), `${p} missing from release`);
  }
  assert.ok(statSync(join(r.dir, 'ui-skill.md')).size > 1000);
  const sums = readFileSync(join(r.dir, 'SHA256SUMS'), 'utf8');
  assert.match(sums, /^[0-9a-f]{64} {2}ui-skill\.md$/m);
});

test('release zip and sha256 are created and match', { skip: !hasZip && 'zip not installed' }, (t) => {
  const { root, cleanup } = makeFixture();
  t.after(cleanup);
  const r = prepareRelease({ root });
  assert.ok(existsSync(r.zipPath));
  const [hash, name] = readFileSync(r.shaPath, 'utf8').trim().split(/\s+/);
  assert.equal(name, 'ui-forge-v0.2.0.zip');
  assert.equal(hash, sha256(readFileSync(r.zipPath)));
  const list = spawnSync('unzip', ['-Z1', r.zipPath], { encoding: 'utf8' });
  assert.equal(list.status, 0, list.stderr);
  for (const entry of ['ui-forge-v0.2.0/ui-knowledge.md', 'ui-forge-v0.2.0/ui-skill.md', 'ui-forge-v0.2.0/CHANGELOG.md']) {
    assert.ok(list.stdout.split('\n').includes(entry), `${entry} missing from zip`);
  }
});

test('release refuses to package when validation fails', (t) => {
  const { root, cleanup } = makeFixture();
  t.after(cleanup);
  const abs = join(root, 'knowledge/patterns/form.md');
  writeFileSync(abs, readFileSync(abs, 'utf8').replace('## States', '## Statuses'));
  assert.throws(() => prepareRelease({ root, zip: false }), /validation failed/);
});

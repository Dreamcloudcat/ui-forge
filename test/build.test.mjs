import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { buildAll, writeBuild } from '../src/build-context.mjs';
import { listFiles, parseFrontmatter, readText, SKILL_OUTPUT_SECTIONS } from '../src/lib.mjs';
import { makeFixture } from '../src/fixture.mjs';

test('build generates ui-knowledge.md and ui-skill.md', (t) => {
  const { root, cleanup } = makeFixture();
  t.after(cleanup);
  writeBuild(root);
  for (const file of ['dist/ui-knowledge.md', 'dist/ui-skill.md']) {
    const abs = join(root, file);
    assert.ok(existsSync(abs), `${file} was not generated`);
    assert.ok(readFileSync(abs, 'utf8').length > 1000, `${file} is unexpectedly short`);
  }
});

test('build merges every core and knowledge file into ui-knowledge.md', (t) => {
  const { root, cleanup } = makeFixture();
  t.after(cleanup);
  const { files } = buildAll(root);
  const knowledge = files.get('dist/ui-knowledge.md');
  const sources = [...listFiles(root, 'core', '.md'), ...listFiles(root, 'knowledge', '.md')];
  assert.ok(sources.length >= 17, `expected at least 17 sources, found ${sources.length}`);
  for (const file of sources) {
    assert.ok(knowledge.includes(`<!-- source: ${file} -->`), `${file} not merged`);
    const { data } = parseFrontmatter(readText(join(root, file)));
    assert.ok(knowledge.includes(`(\`${data.id}\`)`), `${file} id "${data.id}" missing from contents`);
  }
  assert.ok(knowledge.includes('## Design tokens'), 'token table missing');
});

test('build resolves every token reference', (t) => {
  const { root, cleanup } = makeFixture();
  t.after(cleanup);
  const { files } = buildAll(root);
  for (const [path, text] of files) assert.doesNotMatch(text, /\{\{[^}]*\}\}/, `${path} has unresolved {{...}}`);
  for (const [path, text] of files) assert.doesNotMatch(text, /<!--\s*include:/, `${path} has unresolved include`);
});

test('ui-skill.md contains the fixed output sections in order', (t) => {
  const { root, cleanup } = makeFixture();
  t.after(cleanup);
  const { files } = buildAll(root);
  const skill = files.get('dist/ui-skill.md');
  let last = -1;
  for (const heading of SKILL_OUTPUT_SECTIONS) {
    const idx = skill.indexOf(`\n${heading}\n`);
    assert.ok(idx > last, `"${heading}" missing or out of order`);
    last = idx;
  }
  for (let step = 1; step <= 6; step++) assert.match(skill, new RegExp(`Step ${step}: `), `Step ${step} missing`);
});

test('build is deterministic across runs', (t) => {
  const { root, cleanup } = makeFixture();
  t.after(cleanup);
  const a = buildAll(root).files;
  const b = buildAll(root).files;
  assert.deepEqual([...a.keys()], [...b.keys()]);
  for (const key of a.keys()) assert.equal(a.get(key), b.get(key), `${key} differs between builds`);
});

test('build output contains no timestamps', (t) => {
  const { root, cleanup } = makeFixture();
  t.after(cleanup);
  for (const [path, text] of buildAll(root).files) {
    assert.doesNotMatch(text, /\d{4}-\d{2}-\d{2}T\d{2}:\d{2}/, `${path} contains an ISO timestamp`);
  }
});

test('build generates an install entry for every platform', (t) => {
  const { root, cleanup } = makeFixture();
  t.after(cleanup);
  const { files } = buildAll(root);
  for (const path of [
    'dist/adapters/claude/ui-forge/SKILL.md',
    'dist/adapters/cursor/.cursor/rules/ui-forge.mdc',
    'dist/adapters/codex/AGENTS.md',
    'dist/adapters/chatgpt/custom-instructions.md',
    'dist/adapters/gemini/GEMINI.md',
    'dist/adapters/generic/system-prompt.md',
  ]) {
    assert.ok(files.has(path), `${path} not generated`);
    assert.ok(files.get(path).includes('## UI brief'), `${path} does not include the skill`);
  }
  assert.match(files.get('dist/adapters/claude/ui-forge/SKILL.md'), /^---\nname: ui-forge\ndescription: .+\n---\n/);
});

test('build records version and sources in build-info.json', (t) => {
  const { root, cleanup } = makeFixture();
  t.after(cleanup);
  const { files, manifest } = buildAll(root);
  const info = JSON.parse(files.get('dist/build-info.json'));
  assert.equal(info.version, manifest.version);
  assert.ok(info.sources.some((s) => s.path === 'core/ui-rules.md'));
  assert.ok(files.get('dist/ui-knowledge.md').includes(`Version: ${manifest.version}`));
});

test('build outputs end with one newline and have no trailing whitespace', (t) => {
  const { root, cleanup } = makeFixture();
  t.after(cleanup);
  for (const [path, text] of buildAll(root).files) {
    assert.ok(text.endsWith('\n') && !text.endsWith('\n\n'), `${path} must end with exactly one newline`);
    assert.doesNotMatch(text, /[ \t]+$/m, `${path} has trailing whitespace`);
  }
});

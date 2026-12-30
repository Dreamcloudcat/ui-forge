import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, writeFileSync, copyFileSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { validate } from '../src/validate.mjs';
import { writeBuild } from '../src/build-context.mjs';
import { flattenTokens, readJson, REPO_ROOT } from '../src/lib.mjs';
import { makeFixture } from '../src/fixture.mjs';

const messages = (errors) => errors.map((e) => `${e.file}: ${e.message}`).join('\n');

function fixture(t) {
  const f = makeFixture();
  t.after(f.cleanup);
  return f.root;
}

function edit(root, file, fn) {
  const abs = join(root, file);
  writeFileSync(abs, fn(readFileSync(abs, 'utf8')));
}

test('repository sources pass validation', (t) => {
  const root = fixture(t);
  writeBuild(root);
  const errors = validate(root);
  assert.equal(errors.length, 0, messages(errors));
});

test('validation fails when a pattern is missing a required section', (t) => {
  const root = fixture(t);
  edit(root, 'knowledge/patterns/form.md', (s) => s.replace('## Anti-patterns', '## Things to avoid'));
  const errors = validate(root, { checkDist: false });
  assert.ok(
    errors.some((e) => e.file === 'knowledge/patterns/form.md' && /missing required section "## Anti-patterns"/.test(e.message)),
    messages(errors),
  );
});

test('validation fails when a pattern is missing a state row', (t) => {
  const root = fixture(t);
  edit(root, 'knowledge/patterns/dashboard.md', (s) => s.replace(/^\| disabled \|.*\n/m, ''));
  const errors = validate(root, { checkDist: false });
  assert.ok(errors.some((e) => /States table missing "disabled"/.test(e.message)), messages(errors));
});

test('validation fails on duplicate ids', (t) => {
  const root = fixture(t);
  copyFileSync(join(root, 'knowledge/patterns/form.md'), join(root, 'knowledge/patterns/form-copy.md'));
  const errors = validate(root, { checkDist: false });
  assert.ok(errors.some((e) => /duplicate id "form"/.test(e.message)), messages(errors));
});

test('validation fails when skill output sections change', (t) => {
  const root = fixture(t);
  edit(root, 'skill/SKILL.md', (s) => s.replace('## QA\n```', '## Review\n```'));
  const errors = validate(root, { checkDist: false });
  assert.ok(errors.some((e) => e.file === 'skill/SKILL.md' && /output format block/.test(e.message)), messages(errors));
});

test('validation fails when a skill step is missing', (t) => {
  const root = fixture(t);
  edit(root, 'skill/SKILL.md', (s) => s.replace('Step 4: Specify tokens', 'Step 4: Choose tokens'));
  const errors = validate(root, { checkDist: false });
  assert.ok(errors.some((e) => /missing Step 4/.test(e.message)), messages(errors));
});

test('validation fails on skipped heading levels', (t) => {
  const root = fixture(t);
  edit(root, 'knowledge/patterns/pricing.md', (s) => s.replace('## Mobile\n', '## Mobile\n\n#### Too deep\n'));
  const errors = validate(root, { checkDist: false });
  assert.ok(errors.some((e) => /skips from h2 to h4/.test(e.message)), messages(errors));
});

test('validation fails on empty markdown', (t) => {
  const root = fixture(t);
  writeFileSync(join(root, 'knowledge/patterns/blank.md'), '---\nid: blank\ntitle: Blank\n---\n\n');
  const errors = validate(root, { checkDist: false });
  assert.ok(errors.some((e) => e.file === 'knowledge/patterns/blank.md' && /empty/.test(e.message)), messages(errors));
});

test('validation fails on invalid JSON and bad version', (t) => {
  const root = fixture(t);
  edit(root, 'manifest.json', (s) => s.replace('"0.2.0"', '"v0.2"'));
  writeFileSync(join(root, 'tokens/tokens.json'), '{ not json');
  const errors = validate(root, { checkDist: false });
  assert.ok(errors.some((e) => /is not semver/.test(e.message)), messages(errors));
  assert.ok(errors.some((e) => e.file === 'tokens/tokens.json' && /invalid JSON/.test(e.message)), messages(errors));
});

test('validation fails when a required file is missing', (t) => {
  const root = fixture(t);
  rmSync(join(root, 'CHANGELOG.md'));
  const errors = validate(root, { checkDist: false });
  assert.ok(errors.some((e) => e.file === 'CHANGELOG.md' && /missing/.test(e.message)), messages(errors));
});

test('validation fails when dist is stale', (t) => {
  const root = fixture(t);
  writeBuild(root);
  edit(root, 'knowledge/patterns/form.md', (s) => s.replace('Users enter or edit', 'Users type or edit'));
  const errors = validate(root);
  assert.ok(errors.some((e) => e.file === 'dist/ui-knowledge.md' && /out of date/.test(e.message)), messages(errors));
});

test('validation fails on a hard-coded value that has a token', (t) => {
  const root = fixture(t);
  edit(root, 'core/ui-rules.md', (s) => s.replace('Content max width is {{size.container-max}}', 'Content max width is 1200px'));
  const errors = validate(root, { checkDist: false });
  assert.ok(errors.some((e) => /hard-coded "1200px"/.test(e.message)), messages(errors));
});

test('tokens contain the required groups and keys', () => {
  const tokens = readJson(join(REPO_ROOT, 'tokens/tokens.json'));
  for (const group of ['spacing', 'radius', 'color', 'typography', 'elevation', 'breakpoint', 'motion', 'focus']) {
    assert.ok(group in tokens, `missing group ${group}`);
  }
  const flat = flattenTokens(tokens);
  for (const key of ['spacing.4', 'color.accent', 'color.text', 'typography.size.md', 'focus.ring-width']) {
    assert.ok(key in flat, `missing ${key}`);
  }
  assert.equal(flat['focus.ring-color'], flat['color.focus'], 'focus.ring-color alias must resolve to color.focus');
});

test('schema requires all fields and all 8 states', () => {
  const schema = readJson(join(REPO_ROOT, 'schemas/ui-spec.schema.json'));
  for (const field of ['goal', 'audience', 'platform', 'viewport', 'stack', 'tokens', 'layout', 'components', 'states', 'constraints', 'acceptance']) {
    assert.ok(schema.required.includes(field), `${field} not required`);
  }
  assert.deepEqual(
    [...schema.properties.states.required].sort(),
    ['disabled', 'empty', 'error', 'focus', 'loading', 'mobile', 'populated', 'success'],
  );
});

test('example spec has every required schema field and state', () => {
  const schema = readJson(join(REPO_ROOT, 'schemas/ui-spec.schema.json'));
  const spec = readJson(join(REPO_ROOT, 'examples/sign-in.spec.json'));
  for (const field of schema.required) assert.ok(field in spec, `example missing ${field}`);
  for (const key of Object.keys(spec)) assert.ok(key in schema.properties, `example has unknown field ${key}`);
  for (const state of schema.properties.states.required) assert.ok(spec.states[state]?.description, `example state ${state} has no description`);
});

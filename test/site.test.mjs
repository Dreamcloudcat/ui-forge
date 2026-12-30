import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { renderMarkdown, inline, escapeHtml } from '../src/markdown.mjs';
import { buildSite, writeSite } from '../src/build-site.mjs';
import { validate, REQUIRED_PATTERNS } from '../src/validate.mjs';
import { contrastRatio, validateSchema, tokensToCss, flattenTokens, readJson, REPO_ROOT } from '../src/lib.mjs';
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

// Markdown renderer

test('markdown escapes HTML in text and inline code', () => {
  assert.equal(escapeHtml('<a href="x">&</a>'), '&lt;a href=&quot;x&quot;&gt;&amp;&lt;/a&gt;');
  assert.equal(inline('Use `<button>` not <div>'), 'Use <code>&lt;button&gt;</code> not &lt;div&gt;');
});

test('markdown renders headings with ids, offset, and an outline', () => {
  const { html, headings } = renderMarkdown('## When to use\n\nText.\n\n### Edge cases\n', { headingOffset: 1 });
  assert.match(html, /<h3 id="when-to-use">When to use<\/h3>/);
  assert.match(html, /<h4 id="edge-cases">Edge cases<\/h4>/);
  assert.deepEqual(headings.map((h) => [h.level, h.id]), [[3, 'when-to-use'], [4, 'edge-cases']]);
});

test('markdown renders tables inside a scroll wrapper with header cells', () => {
  const { html } = renderMarkdown('| State | Shows |\n| --- | --- |\n| loading | Skeleton |\n');
  assert.match(html, /<div class="table-scroll"><table>/);
  assert.match(html, /<th[^>]*>State<\/th>/);
  assert.match(html, /<td>Skeleton<\/td>/);
});

test('markdown renders checklists, code fences, and rewritten links', () => {
  const md = '- [ ] Focus ring visible\n\n```html\n<b>x</b>\n```\n\nSee [form](knowledge/patterns/form.md).\n';
  const { html } = renderMarkdown(md, { link: (h) => h.replace(/^knowledge\/patterns\/(.+)\.md$/, '$1.html') });
  assert.match(html, /class="checklist"/);
  assert.match(html, /&lt;b&gt;x&lt;\/b&gt;/);
  assert.match(html, /<a href="form.html">form<\/a>/);
});

test('markdown drops javascript: links', () => {
  const { html } = renderMarkdown('[bad](javascript:alert(1))\n');
  assert.doesNotMatch(html, /javascript:/i);
});

// Library helpers

test('contrastRatio matches WCAG reference values', () => {
  assert.equal(contrastRatio('#000000', '#ffffff').toFixed(2), '21.00');
  assert.equal(contrastRatio('#ffffff', '#ffffff').toFixed(2), '1.00');
  assert.equal(contrastRatio('#767676', '#ffffff').toFixed(2), '4.54');
});

test('validateSchema reports type, enum, required, and unknown-property errors', () => {
  const schema = {
    type: 'object', required: ['a'], additionalProperties: false,
    properties: { a: { type: 'string', minLength: 2 }, b: { enum: ['x', 'y'] }, c: { $ref: '#/$defs/list' } },
    $defs: { list: { type: 'array', minItems: 1, items: { type: 'integer' } } },
  };
  assert.deepEqual(validateSchema(schema, { a: 'ok', b: 'x', c: [1] }), []);
  const errors = validateSchema(schema, { b: 'z', c: ['1'], d: 1 });
  assert.ok(errors.some((e) => /missing required "a"/.test(e)), errors.join('\n'));
  assert.ok(errors.some((e) => /"z" is not one of/.test(e)), errors.join('\n'));
  assert.ok(errors.some((e) => /\$\.c\[0\]: expected integer/.test(e)), errors.join('\n'));
  assert.ok(errors.some((e) => /unknown property "d"/.test(e)), errors.join('\n'));
});

test('tokensToCss emits custom properties for every token and a reduced-motion override', () => {
  const flat = flattenTokens(readJson(join(REPO_ROOT, 'tokens', 'tokens.json')));
  const css = tokensToCss(flat, '0.0.0');
  assert.match(css, /--color-accent: #/);
  assert.match(css, /@media \(prefers-reduced-motion: reduce\)/);
  assert.doesNotMatch(css, /\{[a-z]+\.[a-z-]+\}/, 'aliases must be resolved');
});

// Validator checks added with the site

test('validation fails when a token color pair drops below the contrast minimum', (t) => {
  const root = fixture(t);
  edit(root, 'tokens/tokens.json', (s) => {
    const tokens = JSON.parse(s);
    tokens.color['text-muted'].$value = '#b0b4ba';
    return JSON.stringify(tokens, null, 2);
  });
  const errors = validate(root, { checkDist: false });
  assert.ok(errors.some((e) => e.file === 'tokens/tokens.json' && /color\.text-muted on color\.bg is .* below/.test(e.message)), messages(errors));
});

test('validation fails when an example spec breaks the schema', (t) => {
  const root = fixture(t);
  edit(root, 'examples/sign-in.spec.json', (s) => {
    const spec = JSON.parse(s);
    delete spec.states.loading;
    spec.pattern = 'carousel';
    return JSON.stringify(spec, null, 2);
  });
  const errors = validate(root, { checkDist: false });
  const msg = messages(errors);
  assert.ok(errors.some((e) => e.file === 'examples/sign-in.spec.json' && /schema: .*loading/.test(e.message)), msg);
  assert.ok(errors.some((e) => /pattern "carousel" is not a knowledge\/patterns id/.test(e.message)), msg);
});

// Site build

test('site has a page for every pattern, plus index, rules, tokens, and 404', () => {
  const { pages } = buildSite(REPO_ROOT);
  for (const p of ['index.html', 'patterns/index.html', 'rules.html', 'tokens.html', '404.html', '.nojekyll']) {
    assert.ok(pages.has(p), `missing ${p}`);
  }
  for (const id of REQUIRED_PATTERNS) assert.ok(pages.has(`patterns/${id}.html`), `missing patterns/${id}.html`);
});

test('every site page has one h1, a title, a lang, and no unresolved tokens', () => {
  const { pages } = buildSite(REPO_ROOT);
  for (const [path, html] of pages) {
    if (!path.endsWith('.html')) continue;
    assert.equal((html.match(/<h1[\s>]/g) || []).length, 1, `${path}: expected exactly one h1`);
    assert.match(html, /<html lang="en">/, `${path}: missing lang`);
    assert.match(html, /<title>[^<]+<\/title>/, `${path}: missing title`);
    assert.doesNotMatch(html, /\{\{/, `${path}: unresolved {{token}}`);
    assert.match(html, /href="#main"/, `${path}: missing skip link`);
  }
});

test('internal links in site pages resolve to generated or copied files', () => {
  const { pages, copies } = buildSite(REPO_ROOT);
  const files = new Set([...pages.keys(), ...copies.map(([, to]) => to)]);
  for (const [path, html] of pages) {
    if (!path.endsWith('.html')) continue;
    const dir = path.includes('/') ? path.slice(0, path.lastIndexOf('/') + 1) : '';
    for (const [, href] of html.matchAll(/(?:href|src)="([^"#?]+)[^"]*"/g)) {
      if (/^(https?:|mailto:|data:)/.test(href)) continue;
      const target = href.startsWith('/ui-forge/')
        ? href.slice('/ui-forge/'.length)
        : new URL(href, `https://x/${dir}`).pathname.slice(1);
      assert.ok(files.has(target), `${path}: link to ${href} (${target}) does not resolve`);
    }
  }
});

test('every demo names a real pattern and covers the eight states', () => {
  const { demos, patterns } = buildSite(REPO_ROOT);
  const ids = new Set(patterns.map((p) => p.id));
  assert.ok(demos.length >= 3, 'expected at least 3 demos');
  for (const d of demos) {
    assert.ok(ids.has(d.pattern), `${d.file}: pattern "${d.pattern}" is not a pattern id`);
    const src = readFileSync(join(REPO_ROOT, d.file), 'utf8');
    for (const s of ['loading', 'empty', 'populated', 'error', 'disabled', 'success', 'focus', 'mobile']) {
      assert.match(src, new RegExp(`id: '${s}'`), `${d.file}: no "${s}" state`);
    }
  }
});

test('site build is deterministic', (t) => {
  const root = fixture(t);
  const a = writeSite(root, join(root, '_a'));
  const b = writeSite(root, join(root, '_b'));
  for (const [path] of a.pages) {
    assert.equal(readFileSync(join(a.outDir, path), 'utf8'), readFileSync(join(b.outDir, path), 'utf8'), path);
  }
  assert.ok(existsSync(join(a.outDir, 'examples/demos/sign-in.html')));
});

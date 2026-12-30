#!/usr/bin/env node
// Builds the static showcase site into _site/ from the same sources as dist/.
// Output mirrors the repo layout (dist/, examples/demos/) so demo pages keep working with relative paths.
// Usage: node src/build-site.mjs [--out <dir>]
import { cpSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { pathToFileURL } from 'node:url';
import {
  REPO_ROOT, readText, readJson, listFiles, parseFrontmatter, flattenTokens, substituteTokens,
  compareStrings, sectionText, parseTable, contrastRatio, REQUIRED_STATES, SKILL_OUTPUT_SECTIONS,
} from './lib.mjs';
import { buildAll } from './build-context.mjs';
import { renderMarkdown, inline, escapeHtml } from './markdown.mjs';

const STATE_LABELS = {
  loading: 'Loading', empty: 'Empty', populated: 'Populated', error: 'Error',
  disabled: 'Disabled', success: 'Success', focus: 'Focus', mobile: 'Mobile',
};

const PLATFORMS = [
  {
    id: 'claude', name: 'Claude Code',
    text: 'Copy the skill folder into your personal skills. Claude loads it when a task designs or builds UI.',
    cmd: 'mkdir -p ~/.claude/skills\ncp -R adapters/claude/ui-forge ~/.claude/skills/ui-forge',
  },
  {
    id: 'cursor', name: 'Cursor',
    text: 'Add the rule to your project. It applies to HTML, CSS, JSX, TSX, Vue, and Svelte files.',
    cmd: 'mkdir -p .cursor/rules\ncp adapters/cursor/.cursor/rules/ui-forge.mdc .cursor/rules/',
  },
  {
    id: 'codex', name: 'Codex',
    text: 'Put the instructions at your repository root. If AGENTS.md already exists, append to it.',
    cmd: 'cat adapters/codex/AGENTS.md >> AGENTS.md',
  },
  {
    id: 'chatgpt', name: 'ChatGPT',
    text: 'Paste custom-instructions.md into a Custom GPT or Project, then upload ui-knowledge.md as a knowledge file.',
    cmd: 'adapters/chatgpt/custom-instructions.md  → Instructions\nui-knowledge.md                           → Knowledge',
  },
  {
    id: 'gemini', name: 'Gemini',
    text: 'Use GEMINI.md as a Gem\'s instructions, or as GEMINI.md in a Gemini CLI project. Attach ui-knowledge.md.',
    cmd: 'cp adapters/gemini/GEMINI.md ./GEMINI.md',
  },
  {
    id: 'other', name: 'Any other agent',
    text: 'Use ui-skill.md as the system prompt and give the agent ui-knowledge.md as context.',
    cmd: 'ui-skill.md      → system prompt\nui-knowledge.md  → context',
  },
];

function layout({ title, description, depth, current, body, manifest }) {
  const up = depth ? '../'.repeat(depth) : './';
  const nav = [
    ['index.html', 'Overview', 'home'],
    ['patterns/index.html', 'Patterns', 'patterns'],
    ['rules.html', 'Rules', 'rules'],
    ['tokens.html', 'Tokens', 'tokens'],
  ];
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${escapeHtml(title)}</title>
<meta name="description" content="${escapeHtml(description)}">
<meta name="color-scheme" content="light">
<link rel="preload" href="${up}assets/fonts/schibsted-grotesk-latin.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="${up}dist/tokens.css">
<link rel="stylesheet" href="${up}assets/site.css">
<link rel="icon" href="${up}assets/favicon.svg" type="image/svg+xml">
</head>
<body>
<a class="skip" href="#main">Skip to content</a>
<header class="site-header">
  <div class="wrap">
    <a class="wordmark" href="${up}index.html"><span class="mark" aria-hidden="true"></span>UI Forge</a>
    <nav class="site-nav" aria-label="Site">
      <ul>
${nav.map(([href, label, key]) => `        <li><a href="${up}${href}"${key === current ? ' aria-current="page"' : ''}>${label}</a></li>`).join('\n')}
        <li><a href="${escapeHtml(manifest.repository)}">GitHub</a></li>
      </ul>
    </nav>
  </div>
</header>
${body}
<footer class="site-footer">
  <div class="wrap">
    <p>UI Forge v${escapeHtml(manifest.version)}. MIT license. Built from the repository sources by <code>npm run site</code>.</p>
    <p><a href="${escapeHtml(manifest.repository)}">Source</a> · <a href="${escapeHtml(manifest.repository)}/releases/latest">Releases</a> · <a href="${up}assets/fonts/OFL.txt">Font license</a></p>
  </div>
</footer>
<script src="${up}assets/site.js" defer></script>
</body>
</html>
`;
}

function loadPatterns(root, flat) {
  return listFiles(root, 'knowledge/patterns', '.md').map((file) => {
    const { data, body } = parseFrontmatter(readText(join(root, file)));
    const resolved = substituteTokens(body, flat, file);
    const when = sectionText(resolved, 'When to use') || '';
    const firstUse = (/^- (.+)$/m.exec(when) || [])[1] || '';
    const tasks = sectionText(resolved, 'Primary user tasks') || '';
    const states = parseTable(sectionText(resolved, 'States') || '');
    const checklist = (sectionText(resolved, 'Acceptance checklist') || '').split('\n').filter((l) => /^- \[ \]/.test(l)).length;
    return { file, id: data.id, title: data.title, data, body: resolved, firstUse, tasks, states, checklist };
  });
}

function loadDemos(root, patterns) {
  return listFiles(root, 'examples/demos', '.html').map((file) => {
    const html = readText(join(root, file));
    const pattern = (/<meta name="ui-forge:pattern" content="([^"]+)">/.exec(html) || [])[1];
    const title = ((/<title>([^<]+)<\/title>/.exec(html) || [])[1] || file).split(' · ')[0];
    const p = patterns.find((x) => x.id === pattern);
    if (!p) throw new Error(`${file}: <meta name="ui-forge:pattern"> must name a knowledge/patterns id, got "${pattern}"`);
    const id = file.split('/').pop().replace(/\.html$/, '');
    return { id, file, title, pattern, patternTitle: p.title };
  });
}

function homePage({ manifest, patterns, demos, antiPatterns, skillSteps }) {
  const benchData = demos.map((d) => ({
    id: d.id, title: d.title, href: d.file, card: `patterns/${d.pattern}.html`, patternTitle: d.patternTitle.toLowerCase(),
  }));
  const zip = `${manifest.repository}/releases/download/v${manifest.version}/${manifest.name}-v${manifest.version}.zip`;
  const body = `
<main id="main">
  <section class="hero">
    <div class="wrap">
      <h1>Every screen has eight states. Agents usually design one.</h1>
      <p class="lede">UI Forge is a set of rules, 15 pattern cards, and design tokens you install into Claude Code, Cursor, Codex, ChatGPT, or Gemini. The agent then plans the task first, specifies every state, and ships code you can run and check.</p>
      <div class="actions">
        <a class="btn btn-primary" href="#install">Install the skill</a>
        <a class="btn" href="patterns/index.html">Browse the 15 patterns</a>
        <span class="version">v${escapeHtml(manifest.version)} · <a href="${escapeHtml(zip)}">Download zip</a></span>
      </div>
    </div>
  </section>

  <section aria-labelledby="bench-h">
    <div class="wrap">
      <h2 id="bench-h" class="visually-hidden">Live demos</h2>
      <div class="bench" data-bench>
        <script type="application/json">${JSON.stringify(benchData).replace(/</g, '\\u003c')}</script>
        <div class="bench-rail">
          <div>
            <h2 id="demo-h">Demo</h2>
            <div class="demo-picker" role="group" aria-labelledby="demo-h">
${demos.map((d, i) => `              <button type="button" data-demo="${d.id}" aria-pressed="${i === 0}">${escapeHtml(d.title)}<span class="pattern-id">${escapeHtml(d.pattern)}</span></button>`).join('\n')}
            </div>
          </div>
          <div>
            <h2 id="states-h">State</h2>
            <ul class="state-list" aria-labelledby="states-h"></ul>
          </div>
        </div>
        <div class="bench-stage">
          <div class="stage-bar">
            <p class="where"><strong data-where-demo>${escapeHtml(demos[0].title)}</strong>, <span data-where-state>loading</span></p>
            <p><a data-card href="patterns/${demos[0].pattern}.html">Read the card</a> · <a data-open href="${demos[0].file}">Open full page</a></p>
          </div>
          <div class="stage-frame" data-viewport="desktop">
            <iframe src="${demos[0].file}?embed=1" title="${escapeHtml(demos[0].title)} demo" loading="eager"></iframe>
          </div>
          <p class="redline-note" aria-live="polite"><span class="pin" aria-hidden="true">Rule</span><span data-note>Pick a state to see what the card requires for it.</span></p>
        </div>
      </div>
      <noscript><p>The demos run without the site script too: ${demos.map((d) => `<a href="${d.file}">${escapeHtml(d.title)}</a>`).join(', ')}.</p></noscript>
    </div>
  </section>

  <section class="section" aria-labelledby="process-h">
    <div class="wrap">
      <div class="section-head">
        <h2 id="process-h">Six steps, in order, every time</h2>
        <p>The skill makes the agent write down the task and the content ranking before it picks a single color. Each answer ends with a QA list that marks every check PASS or FAIL.</p>
      </div>
      <ol class="steps">
${skillSteps.map((s) => `        <li><h3>${escapeHtml(s.title)}</h3><p>${inline(s.summary)}</p></li>`).join('\n')}
      </ol>
      <div class="output-format">
        <p>Answers always use these four sections, so you can scan any reply the same way and see what is missing.</p>
        <pre><code>${SKILL_OUTPUT_SECTIONS.map(escapeHtml).join('\n')}</code></pre>
      </div>
    </div>
  </section>

  <section class="section" aria-labelledby="patterns-h">
    <div class="wrap">
      <div class="section-head">
        <h2 id="patterns-h">15 pattern cards</h2>
        <p>Each card names the user's tasks, the hierarchy, the components, all eight states with exact behavior, and an acceptance checklist.</p>
      </div>
      ${patternTable(patterns, demos, 'patterns/')}
    </div>
  </section>

  <section class="section" aria-labelledby="banned-h">
    <div class="wrap">
      <div class="section-head">
        <h2 id="banned-h">Banned unless you give a reason</h2>
        <p>These are the looks agents reach for by default. The skill refuses them unless your brief states why the product needs one.</p>
      </div>
      <ul class="banned">
${antiPatterns.map((a) => `        <li><span class="name">${escapeHtml(a.id)}</span><p>${inline(a.summary)}</p></li>`).join('\n')}
      </ul>
    </div>
  </section>

  <section class="section" id="install" aria-labelledby="install-h">
    <div class="wrap">
      <div class="section-head">
        <h2 id="install-h">Install in two minutes</h2>
        <p>Download <a href="${escapeHtml(zip)}">${escapeHtml(manifest.name)}-v${escapeHtml(manifest.version)}.zip</a>, unzip it, and run the step for your tool from inside the unzipped folder.</p>
      </div>
      <div class="install-grid">
        <div class="platform-tabs" role="tablist" aria-label="Platform">
${PLATFORMS.map((p, i) => `          <button type="button" role="tab" id="tab-${p.id}" aria-controls="panel-${p.id}" aria-selected="${i === 0}" tabindex="${i === 0 ? 0 : -1}">${escapeHtml(p.name)}</button>`).join('\n')}
        </div>
${PLATFORMS.map((p, i) => `        <div class="platform-panel" role="tabpanel" id="panel-${p.id}" aria-labelledby="tab-${p.id}" tabindex="0"${i ? ' hidden' : ''}>
          <p>${escapeHtml(p.text)}</p>
          <div class="copy-row">
            <pre><code id="cmd-${p.id}">${escapeHtml(p.cmd)}</code></pre>
            <button class="btn" type="button" data-copy="cmd-${p.id}" data-status="copied-${p.id}" hidden>Copy</button>
          </div>
          <p class="copy-status" id="copied-${p.id}" role="status"></p>
        </div>`).join('\n')}
      </div>
    </div>
  </section>
</main>`;
  return layout({
    title: 'UI Forge: UI rules and patterns for AI agents',
    description: 'Rules, 15 UI pattern cards, and design tokens that make AI agents design task-first, accessible UI with every state covered.',
    depth: 0, current: 'home', body, manifest,
  });
}

function patternTable(patterns, demos, prefix) {
  const hasDemo = new Set(demos.map((d) => d.pattern));
  return `<div class="table-scroll"><table class="pattern-table">
        <thead><tr><th scope="col">Pattern</th><th scope="col">Use it when</th><th scope="col">Checks</th><th scope="col">Demo</th></tr></thead>
        <tbody>
${patterns.map((p) => `          <tr><td><a href="${prefix}${p.id}.html">${escapeHtml(p.title)}</a></td><td class="use">${inline(p.firstUse)}</td><td>${p.checklist}</td><td>${hasDemo.has(p.id) ? '<span class="demo-flag">Live</span>' : '<span class="visually-hidden">None</span>'}</td></tr>`).join('\n')}
        </tbody>
      </table></div>`;
}

function docPage({ title, lede, crumbs, facts, html, headings, depth, current, manifest, description, after = '' }) {
  const toc = headings.filter((h) => h.level === 2);
  const body = `
<main id="main">
  <div class="wrap">
    <div class="page-head">
      ${crumbs ? `<p class="crumbs">${crumbs}</p>` : ''}
      <h1>${escapeHtml(title)}</h1>
      ${lede ? `<p class="lede">${inline(lede)}</p>` : ''}
      ${facts && facts.length ? `<dl class="facts">${facts.map(([k, v]) => `<div><dt>${escapeHtml(k)}</dt><dd>${v}</dd></div>`).join('')}</dl>` : ''}
    </div>
    <div class="doc">
      <nav class="toc" aria-labelledby="toc-h">
        <h2 id="toc-h">On this page</h2>
        <ol>
${toc.map((h) => `          <li><a href="#${h.id}">${inline(h.text)}</a></li>`).join('\n')}
        </ol>
      </nav>
      <article class="prose">
${html}
${after}
      </article>
    </div>
  </div>
</main>`;
  return layout({ title: `${title} · UI Forge`, description, depth, current, body, manifest });
}

function patternPage(p, demos, manifest) {
  const { html, headings } = renderMarkdown(p.body.replace(/^\s*# .*\n+/, ''), {
    link: (href) => href.replace(/^knowledge\/patterns\/([\w-]+)\.md$/, '$1.html'),
  });
  const withMatrix = html.replace(
    /(<h2 id="states">States<\/h2>\n<div class="table-scroll"><table)/,
    '$1 class="state-matrix"',
  );
  const demo = demos.find((d) => d.pattern === p.id);
  const after = demo
    ? `<h2 id="live-demo">Live demo</h2>
<p>${escapeHtml(demo.title)} implements this card. Switch states with the bar at the top of the page.</p>
<p><a class="btn" href="../${demo.file}">Open the ${escapeHtml(demo.title)} demo</a></p>`
    : '';
  if (demo) headings.push({ level: 2, text: 'Live demo', id: 'live-demo' });
  const tags = (p.data.applies_to || []).join(', ');
  return docPage({
    title: p.title,
    lede: p.firstUse,
    crumbs: `<a href="index.html">Patterns</a> / <code>${escapeHtml(p.id)}</code>`,
    facts: [
      ['Priority', escapeHtml(p.data.priority || '')],
      ['Applies to', escapeHtml(tags)],
      ['States', String(p.states.length)],
      ['Checks', String(p.checklist)],
    ],
    html: withMatrix, headings, depth: 1, current: 'patterns', manifest, after,
    description: `${p.title} pattern card: tasks, layout, components, all eight states, and acceptance checks.`,
  });
}

function patternsIndex(patterns, demos, manifest) {
  const body = `
<main id="main">
  <div class="wrap">
    <div class="page-head">
      <h1>Patterns</h1>
      <p class="lede">15 cards. Each has the same 11 sections, so an agent or a reviewer always knows where to look.</p>
    </div>
    <div class="section" style="padding-top: var(--spacing-5)">
      ${patternTable(patterns, demos, '')}
    </div>
  </div>
</main>`;
  return layout({ title: 'Patterns · UI Forge', description: 'All 15 UI Forge pattern cards.', depth: 1, current: 'patterns', body, manifest });
}

function tokensPage(flat, manifest) {
  const colors = Object.keys(flat).filter((k) => k.startsWith('color.')).sort(compareStrings);
  const hex = (v) => /^#[0-9a-f]{6}$/i.test(String(v));
  const swatches = colors.map((k) => {
    const v = flat[k];
    const onBg = hex(v) ? `${contrastRatio(v, flat['color.bg']).toFixed(2)}:1 on bg` : '';
    return `<div class="swatch"><div class="chip" style="background:${escapeHtml(v)}"></div><div class="meta"><code>${escapeHtml(k)}</code><code>${escapeHtml(v)}</code>${onBg ? `<span class="ratio">${onBg}</span>` : ''}</div></div>`;
  }).join('\n');
  const spacing = Object.keys(flat).filter((k) => /^spacing\.\d+$/.test(k)).sort((a, b) => parseInt(flat[a], 10) - parseInt(flat[b], 10));
  const scale = spacing.map((k) => `<div class="scale-row"><code>${k}</code><span>${flat[k]}</span><span class="bar" style="width:${flat[k]}"></span></div>`).join('\n');
  const sizes = Object.keys(flat).filter((k) => k.startsWith('typography.size.')).sort((a, b) => parseInt(flat[a], 10) - parseInt(flat[b], 10));
  const type = sizes.map((k) => `<div class="type-row"><code>${k} · ${flat[k]}</code><span class="sample" style="font-size:${flat[k]}">Overdue invoices need a reminder</span></div>`).join('\n');
  const rest = Object.keys(flat).filter((k) => !/^(color|spacing|typography\.size)\./.test(k)).sort(compareStrings);
  const table = `<div class="table-scroll"><table><thead><tr><th scope="col">Token</th><th scope="col">Value</th></tr></thead><tbody>
${rest.map((k) => `<tr><td><code>${escapeHtml(k)}</code></td><td><code>${escapeHtml(String(flat[k]))}</code></td></tr>`).join('\n')}
</tbody></table></div>`;
  const html = `<h2 id="color">Color</h2>
<p>Text and status colors meet ${flat['contrast.text']}:1 on every background. The validator checks each pair on every build.</p>
<div class="swatches">
${swatches}
</div>
<h2 id="spacing">Spacing</h2>
<p>A 4px base scale. Space between groups is at least twice the space inside a group.</p>
<div class="scale">
${scale}
</div>
<h2 id="type">Type sizes</h2>
<p>Shown in the default system stack, which is what implementations use.</p>
<div>
${type}
</div>
<h2 id="other">Everything else</h2>
${table}
<h2 id="use">Use in code</h2>
<p>Link <code>dist/tokens.css</code> and use the custom properties. Every dot in a token path becomes a dash.</p>
<pre><code>${escapeHtml(`<link rel="stylesheet" href="tokens.css">\n\n.button {\n  padding: 0 var(--spacing-4);\n  border-radius: var(--radius-md);\n  background: var(--color-accent);\n}`)}</code></pre>`;
  const headings = [['color', 'Color'], ['spacing', 'Spacing'], ['type', 'Type sizes'], ['other', 'Everything else'], ['use', 'Use in code']].map(([id, text]) => ({ level: 2, id, text }));
  return docPage({
    title: 'Design tokens', lede: 'The single source for every default value. Rules and pattern cards reference these instead of repeating numbers.',
    html, headings, depth: 0, current: 'tokens', manifest, description: 'UI Forge design tokens: color, spacing, type, motion, focus.',
  });
}

function rulesPage(root, flat, manifest) {
  const docs = ['core/ui-rules.md', 'core/anti-patterns.md'].map((f) => {
    const { body } = parseFrontmatter(readText(join(root, f)));
    return substituteTokens(body, flat, f).replace(/^\s*# .*\n+/, '');
  });
  const rules = renderMarkdown(docs[0]);
  // Anti-pattern ids become h3 under one h2, so the page keeps a single outline.
  const anti = renderMarkdown(docs[1], { headingOffset: 1 });
  const antiHtml = `<h2 id="banned-anti-patterns">Banned anti-patterns</h2>\n${anti.html}`;
  return docPage({
    title: 'Core rules', lede: 'These apply to every screen. Pattern cards add detail but never override them.',
    html: `${rules.html}\n${antiHtml}`,
    headings: [...rules.headings, { level: 2, id: 'banned-anti-patterns', text: 'Banned anti-patterns' }],
    depth: 0, current: 'rules', manifest, description: 'UI Forge core rules: structure, visual, states, responsive, code, and quality gates.',
  });
}

function skillSteps(root) {
  const { body } = parseFrontmatter(readText(join(root, 'skill/SKILL.md')));
  const steps = [];
  const re = /^### Step (\d): (.+)\n\n([\s\S]*?)(?=\n### |\n## |$)/gm;
  let m;
  while ((m = re.exec(body))) {
    const first = m[3].split('\n').find((l) => l.trim()) || '';
    steps.push({ n: Number(m[1]), title: m[2], summary: first.replace(/^- /, '').replace(/:$/, '.') });
  }
  return steps;
}

function antiPatternList(root) {
  const { body } = parseFrontmatter(readText(join(root, 'core/anti-patterns.md')));
  const out = [];
  const re = /^## ([\w-]+)\n\n(.+)$/gm;
  let m;
  while ((m = re.exec(body))) out.push({ id: m[1], summary: m[2].split('. ')[0].replace(/\.$/, '') + '.' });
  return out;
}

const FAVICON = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><rect x="3" y="3" width="26" height="26" rx="3" fill="#fff" stroke="#c8102e" stroke-width="4"/><rect x="10" y="10" width="12" height="12" fill="#1a1d21"/></svg>\n`;

/**
 * Build the site in memory. Returns text files and a list of files to copy as-is.
 * @param {string} root
 */
export function buildSite(root = REPO_ROOT) {
  const manifest = readJson(join(root, 'manifest.json'));
  if (!manifest.repository) throw new Error('manifest.json: "repository" is required for the site');
  const flat = flattenTokens(readJson(join(root, 'tokens', 'tokens.json')));
  const { files: distFiles } = buildAll(root);
  const patterns = loadPatterns(root, flat);
  const demos = loadDemos(root, patterns);

  for (const p of patterns) {
    const ids = p.states.map((r) => r.State);
    for (const s of REQUIRED_STATES) if (!ids.includes(s)) throw new Error(`${p.file}: states table has no "${s}" row`);
  }

  const pages = new Map();
  pages.set('index.html', homePage({ manifest, patterns, demos, antiPatterns: antiPatternList(root), skillSteps: skillSteps(root) }));
  pages.set('patterns/index.html', patternsIndex(patterns, demos, manifest));
  for (const p of patterns) pages.set(`patterns/${p.id}.html`, patternPage(p, demos, manifest));
  pages.set('rules.html', rulesPage(root, flat, manifest));
  pages.set('tokens.html', tokensPage(flat, manifest));
  pages.set('404.html', layout({
    title: 'Page not found · UI Forge', description: 'Page not found', depth: 0, current: '', manifest,
    body: `<main id="main"><div class="wrap"><div class="page-head"><h1>This page doesn't exist</h1><p class="lede">The link may be old, or the pattern may have a new name.</p></div><p style="margin-top: var(--spacing-5)"><a class="btn btn-primary" href="/ui-forge/patterns/index.html">Browse all patterns</a></p></div></main>`,
  }));
  pages.set('assets/favicon.svg', FAVICON);
  pages.set('.nojekyll', '');
  for (const f of ['dist/tokens.css', 'dist/ui-skill.md', 'dist/ui-knowledge.md']) pages.set(f, distFiles.get(f));

  for (const [k, v] of pages) if (/\.(html|css|md|svg)$/.test(k)) pages.set(k, `${v.replace(/[ \t]+$/gm, '').replace(/\s+$/, '')}\n`);

  const copies = [
    ...listFiles(root, 'site/assets').map((f) => [f, f.replace(/^site\//, '')]),
    ...listFiles(root, 'examples/demos').map((f) => [f, f]),
    ['examples/sign-in.spec.json', 'examples/sign-in.spec.json'],
    ['schemas/ui-spec.schema.json', 'schemas/ui-spec.schema.json'],
    ['tokens/tokens.json', 'tokens/tokens.json'],
  ].sort((a, b) => compareStrings(a[1], b[1]));

  return { pages, copies, manifest, patterns, demos };
}

export function writeSite(root = REPO_ROOT, outDir = join(root, '_site')) {
  const site = buildSite(root);
  rmSync(outDir, { recursive: true, force: true });
  for (const [path, text] of [...site.pages].sort((a, b) => compareStrings(a[0], b[0]))) {
    const abs = join(outDir, path);
    mkdirSync(dirname(abs), { recursive: true });
    writeFileSync(abs, text);
  }
  for (const [from, to] of site.copies) {
    const abs = join(outDir, to);
    mkdirSync(dirname(abs), { recursive: true });
    cpSync(join(root, from), abs);
  }
  return { ...site, outDir };
}

if (import.meta.url === pathToFileURL(process.argv[1] || '').href) {
  try {
    const i = process.argv.indexOf('--out');
    const out = i > -1 ? process.argv[i + 1] : undefined;
    const s = writeSite(REPO_ROOT, out);
    console.log(`Built site: ${s.pages.size} generated + ${s.copies.length} copied files in ${s.outDir}`);
  } catch (err) {
    console.error(`site build failed: ${err.message}`);
    process.exit(1);
  }
}

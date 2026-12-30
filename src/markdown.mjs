// Minimal Markdown to HTML renderer for the site. Node.js built-ins only.
// Covers what this repo's sources use: headings, paragraphs, lists (with task items),
// pipe tables, fenced code, blockquotes, and inline code, bold, italic, and links.
// All text is HTML-escaped; raw HTML in sources is rendered as text.
import { slugify } from './lib.mjs';

export function escapeHtml(s) {
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

/**
 * Inline formatting. Code spans are cut out first so their contents are never formatted.
 * @param {string} text
 * @param {{ link?: (href: string) => string }} [opts]
 */
export function inline(text, opts = {}) {
  const codes = [];
  let s = text.replace(/`([^`]+)`/g, (_, c) => {
    codes.push(c);
    return `\u0000${codes.length - 1}\u0000`;
  });
  s = escapeHtml(s);
  s = s.replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (_, label, href) => {
    const url = opts.link ? opts.link(href) : href;
    const safe = /^(https?:|mailto:|#|\.{0,2}\/|[\w-]+(\.[\w-]+)*\/?(#.*)?$)/i.test(url) ? url : '#';
    const external = /^https?:/i.test(safe);
    return `<a href="${safe}"${external ? ' rel="noopener"' : ''}>${label}</a>`;
  });
  s = s.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
  s = s.replace(/(^|[\s(])\*([^*\s][^*]*)\*(?=[\s).,;:!?]|$)/g, '$1<em>$2</em>');
  s = s.replace(/\u0000(\d+)\u0000/g, (_, i) => `<code>${escapeHtml(codes[Number(i)])}</code>`);
  return s;
}

/**
 * Render Markdown to HTML.
 * @param {string} md
 * @param {{ headingOffset?: number, link?: (href: string) => string, idPrefix?: string }} [opts]
 * @returns {{ html: string, headings: { level: number, text: string, id: string }[] }}
 */
export function renderMarkdown(md, opts = {}) {
  const lines = md.replace(/\r\n?/g, '\n').split('\n');
  const out = [];
  const headings = [];
  const used = new Map();
  const offset = opts.headingOffset || 0;
  let i = 0;

  const uniqueId = (text) => {
    const base = (opts.idPrefix || '') + (slugify(text) || 'section');
    const n = used.get(base) || 0;
    used.set(base, n + 1);
    return n ? `${base}-${n}` : base;
  };
  const isBlockStart = (l) => /^(#{1,6}\s|```|~~~|\s*[-*]\s|\s*\d+\.\s|>\s?|\|)/.test(l);

  while (i < lines.length) {
    const line = lines[i];

    if (!line.trim()) { i++; continue; }

    const fence = /^(```|~~~)\s*([\w-]*)\s*$/.exec(line);
    if (fence) {
      const body = [];
      i++;
      while (i < lines.length && !lines[i].startsWith(fence[1])) body.push(lines[i++]);
      i++;
      const lang = fence[2] ? ` data-lang="${escapeHtml(fence[2])}"` : '';
      out.push(`<pre${lang}><code>${escapeHtml(body.join('\n'))}</code></pre>`);
      continue;
    }

    const h = /^(#{1,6})\s+(.+?)\s*#*\s*$/.exec(line);
    if (h) {
      const level = Math.min(6, h[1].length + offset);
      const id = uniqueId(h[2]);
      headings.push({ level, text: h[2], id });
      out.push(`<h${level} id="${id}">${inline(h[2], opts)}</h${level}>`);
      i++;
      continue;
    }

    if (/^\s*\|.*\|\s*$/.test(line) && i + 1 < lines.length && /^\s*\|[\s:|-]+\|\s*$/.test(lines[i + 1])) {
      const cells = (l) => l.trim().replace(/^\||\|$/g, '').split(/(?<!\\)\|/).map((c) => c.trim().replace(/\\\|/g, '|'));
      const head = cells(line);
      const align = cells(lines[i + 1]).map((c) => (/^:-+:$/.test(c) ? 'center' : /-+:$/.test(c) ? 'right' : ''));
      i += 2;
      const rows = [];
      while (i < lines.length && /^\s*\|.*\|\s*$/.test(lines[i])) rows.push(cells(lines[i++]));
      const th = head.map((c, j) => `<th scope="col"${align[j] ? ` style="text-align:${align[j]}"` : ''}>${inline(c, opts)}</th>`).join('');
      const tb = rows.map((r) => `<tr>${r.map((c, j) => `<td${align[j] ? ` style="text-align:${align[j]}"` : ''}>${inline(c, opts)}</td>`).join('')}</tr>`).join('\n');
      out.push(`<div class="table-scroll"><table>\n<thead><tr>${th}</tr></thead>\n<tbody>\n${tb}\n</tbody>\n</table></div>`);
      continue;
    }

    const listMatch = /^(\s*)([-*]|\d+\.)\s+/.exec(line);
    if (listMatch) {
      const ordered = /\d/.test(listMatch[2]);
      const indent = listMatch[1].length;
      const items = [];
      while (i < lines.length) {
        const m = /^(\s*)([-*]|\d+\.)\s+(.*)$/.exec(lines[i]);
        if (m && m[1].length === indent && /\d/.test(m[2]) === ordered) {
          items.push([m[3]]);
          i++;
        } else if (items.length && lines[i].trim() && /^\s+/.test(lines[i]) && !(m && m[1].length < indent)) {
          items[items.length - 1].push(lines[i].trim());
          i++;
        } else break;
      }
      const isTask = items.every((it) => /^\[[ xX]\]\s/.test(it[0]));
      const lis = items.map((it) => {
        let text = it.join(' ');
        if (isTask) {
          const done = /^\[[xX]\]/.test(text);
          text = text.replace(/^\[[ xX]\]\s+/, '');
          return `<li><span class="task-box" aria-hidden="true">${done ? '&#x2611;' : '&#x2610;'}</span> ${inline(text, opts)}</li>`;
        }
        return `<li>${inline(text, opts)}</li>`;
      }).join('\n');
      const tag = ordered ? 'ol' : 'ul';
      out.push(`<${tag}${isTask ? ' class="checklist"' : ''}>\n${lis}\n</${tag}>`);
      continue;
    }

    if (/^>\s?/.test(line)) {
      const body = [];
      while (i < lines.length && /^>\s?/.test(lines[i])) body.push(lines[i++].replace(/^>\s?/, ''));
      out.push(`<blockquote>${renderMarkdown(body.join('\n'), opts).html}</blockquote>`);
      continue;
    }

    const para = [line.trim()];
    i++;
    while (i < lines.length && lines[i].trim() && !isBlockStart(lines[i])) para.push(lines[i++].trim());
    out.push(`<p>${inline(para.join(' '), opts)}</p>`);
  }

  return { html: out.join('\n'), headings };
}

# Architecture

## Goals

- One source for every rule and default value.
- Generated files that are byte-identical for identical sources.
- No runtime dependencies beyond Node.js 20.

## Source layout

| Path | Role |
| --- | --- |
| `core/ui-rules.md` | Rules that apply to every screen |
| `core/anti-patterns.md` | Banned visual patterns; each `##` heading is an id |
| `knowledge/patterns/*.md` | One pattern card per file; file name equals `id` |
| `skill/SKILL.md` | Agent process and output format |
| `tokens/tokens.json` | Default values in Design Tokens Community Group format |
| `schemas/ui-spec.schema.json` | Shape of a machine-readable design spec |
| `adapters/<platform>/...` | Install templates with include markers |
| `examples/` | Sample spec (validated against the schema) and live demos for the site |
| `site/assets/` | Site CSS, JS, and self-hosted font |
| `manifest.json` | Name, version, core file order, repository and site URLs |

## Single source of default values

Markdown never repeats a token value. It writes `{{spacing.4}}` or `{{color.accent}}`, and the build replaces it with the value from `tokens/tokens.json`. Token values may alias other tokens (`"{color.focus}"`). The validator fails if a core or skill file hard-codes a pixel value that a spacing, radius, breakpoint, size, or focus token already defines.

The schema describes shape only and contains no defaults, so it cannot conflict with tokens.

## Build

`src/build-context.mjs`:

1. Reads `manifest.json` for name, version, and core order.
2. Lists `core/` and `knowledge/` recursively with byte-wise sorting.
3. Parses frontmatter, substitutes tokens, and demotes headings one level so each card nests under the combined document's `#` title.
4. Writes `dist/ui-knowledge.md` (contents, core, knowledge, token table) and `dist/ui-skill.md` (skill plus core rules).
5. Renders each file in `adapters/` by replacing `{{version}}`, tokens, and `<!-- include:<key> -->` markers.
6. Writes `dist/tokens.css`, the tokens as CSS custom properties.
7. Writes `dist/build-info.json` with SHA-256 hashes of every source and output.

The build deletes `dist/` first, writes no timestamps, and sorts every list, so two builds of the same sources are identical.

## Validation

`src/validate.mjs` exports `validate(root)` returning `{ file, message }` failures. The CLI exits 1 when any exist. The last check rebuilds in memory and compares with `dist/`, which catches edits to sources without a rebuild and stale files.

## Site

`src/build-site.mjs` renders the same sources into `_site/` with `src/markdown.mjs`, a small renderer that escapes all text. It writes the home page, a page per pattern card, the rules, the tokens, and a 404 page, and copies the demos from `examples/demos/`. Demos load `dist/tokens.css`, so they use the same values agents are told to use. Each demo declares its pattern with `<meta name="ui-forge:pattern">` and its states in `window.DEMO_STATES`; `_states.js` drives them and reports the current state to the home page bench with `postMessage`, accepting messages only from the same origin.

The site is built like `dist/`: no timestamps, sorted output. `.github/workflows/pages.yml` runs the checks, builds the site, and deploys it to GitHub Pages on every push to `main`.

## Release

`src/prepare-release.mjs` builds, validates, copies the release set into `release/ui-forge-v<version>/`, writes `SHA256SUMS`, sets every file's mtime to 2000-01-01 UTC, and zips with sorted names so the zip is reproducible on the same platform and `zip` version.

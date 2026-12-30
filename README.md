# UI Forge

UI Forge is a UI design knowledge base and agent skill. It makes Claude, ChatGPT, Gemini, Cursor, Codex, and other agents that accept Markdown instructions produce UI that starts from the user's task, covers every interaction state, works with the keyboard, and ships as minimal runnable code.

**Site:** <https://dreamcloudcat.github.io/ui-forge/> shows live demos you can switch through all eight states, plus every pattern card, rule, and token.

## What it contains

| Path | Contents |
| --- | --- |
| `core/ui-rules.md` | Rules for structure, visual style, states, responsive layout, code, and quality gates |
| `core/anti-patterns.md` | Visual patterns banned by default, with ids |
| `knowledge/patterns/` | 15 UI pattern cards: dashboard, data table, form, search and filter, detail page, settings, authentication, onboarding, pricing, marketing landing, file management, notifications, activity feed, checkout, empty and error states |
| `skill/SKILL.md` | The six-step process and fixed output format agents follow |
| `tokens/tokens.json` | Default design tokens, the single source for every default value |
| `schemas/ui-spec.schema.json` | JSON Schema for a machine-readable design spec |
| `adapters/` | Install templates for each platform |
| `examples/` | A sample design spec and the live demos shown on the site |
| `site/` | Site styles, script, and font |
| `dist/` | Generated files. Do not edit. |

## Install

Download `ui-forge-v<version>.zip` from the GitHub Release, or build from source (see below). Then copy the entry for your platform:

| Platform | File in the release | Where it goes |
| --- | --- | --- |
| Claude Code | `adapters/claude/ui-forge/` (folder) | `~/.claude/skills/ui-forge/` |
| Cursor | `adapters/cursor/.cursor/rules/ui-forge.mdc` | `<project>/.cursor/rules/ui-forge.mdc` |
| Codex | `adapters/codex/AGENTS.md` | `<project>/AGENTS.md` |
| ChatGPT | `adapters/chatgpt/custom-instructions.md` + `ui-knowledge.md` | GPT instructions + knowledge file |
| Gemini | `adapters/gemini/GEMINI.md` + `ui-knowledge.md` | Gem instructions or `GEMINI.md` |
| Other | `ui-skill.md` + `ui-knowledge.md` | System prompt + context |

Details: [docs/installation.md](docs/installation.md).

## What agents output

Every answer has four sections:

```text
## UI brief
## Design spec
## Implementation
## QA
```

## Develop

Requires Node.js 20 or later. No runtime dependencies.

```bash
npm ci
npm run check
```

| Script | What it does |
| --- | --- |
| `npm run build` | Generates `dist/` from sources |
| `npm run validate` | Checks sources, pattern structure, ids, tokens, color contrast, schema, example specs, and that `dist/` is current |
| `npm test` | Runs `node --test` |
| `npm run site` | Builds the website into `_site/` |
| `npm run preview` | Serves `_site/` at <http://127.0.0.1:4173/ui-forge/> |
| `npm run check` | Build, validate, test, then site, in order |
| `npm run release:prepare` | Builds `release/ui-forge-v<version>/` with zip and sha256 |

Architecture: [docs/architecture.md](docs/architecture.md). Release process: [docs/release.md](docs/release.md). Contributing: [CONTRIBUTING.md](CONTRIBUTING.md).

## License

MIT. See [LICENSE](LICENSE).

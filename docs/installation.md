# Installation

Get the files from a release zip, or build them with `npm ci && npm run build` and use `dist/`. Paths below are relative to the unzipped release folder. In a source checkout, `adapters/` lives at `dist/adapters/`.

Check the download first:

```bash
shasum -a 256 -c ui-forge-v0.2.0.zip.sha256
```

## Claude Code

Personal skill, available in every project:

```bash
mkdir -p ~/.claude/skills
cp -R adapters/claude/ui-forge ~/.claude/skills/ui-forge
```

For one project, copy the folder to `<project>/.claude/skills/ui-forge` instead. The folder holds `SKILL.md` and `ui-knowledge.md`; the skill tells Claude to read the pattern cards from `ui-knowledge.md`.

## Cursor

```bash
mkdir -p .cursor/rules
cp adapters/cursor/.cursor/rules/ui-forge.mdc .cursor/rules/ui-forge.mdc
```

The rule applies automatically to HTML, CSS, JSX, TSX, Vue, and Svelte files. Mention `@ui-forge` to apply it elsewhere.

## Codex

Copy `adapters/codex/AGENTS.md` to the project root. If `AGENTS.md` already exists, append the file's contents to it.

## ChatGPT

1. Create a Custom GPT or a Project.
2. Paste `adapters/chatgpt/custom-instructions.md` into Instructions.
3. Upload `ui-knowledge.md` as a knowledge file.

Custom GPT instructions have a character limit. If the file exceeds it, paste `skill/SKILL.md` instead and upload `ui-skill.md` and `ui-knowledge.md` as knowledge.

## Gemini

- Gem: paste `adapters/gemini/GEMINI.md` into the Gem's instructions and attach `ui-knowledge.md`.
- Gemini CLI: copy `adapters/gemini/GEMINI.md` to the project root as `GEMINI.md`.

## Other agents

Use `ui-skill.md` as the system prompt and provide `ui-knowledge.md` as context.

## Verify the install

Ask the agent: "Design a sign-in page." The answer should have exactly four sections, `## UI brief`, `## Design spec`, `## Implementation`, `## QA`, and the QA section should list PASS or FAIL per check.

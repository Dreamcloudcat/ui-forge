# Adapters

Templates in this folder become install entries in `dist/adapters/` when you run `npm run build`. Each template uses `<!-- include:skill -->` (or another include key) and `{{version}}`; the build fills them in. Do not copy rule text into these templates. Edit `skill/SKILL.md` or `core/` instead.

| Platform | Template | Install to |
| --- | --- | --- |
| Claude Code | `claude/ui-forge/` (`SKILL.md` + `ui-knowledge.md`) | `~/.claude/skills/ui-forge/` or `.claude/skills/ui-forge/` |
| Cursor | `cursor/.cursor/rules/ui-forge.mdc` | `.cursor/rules/ui-forge.mdc` |
| Codex | `codex/AGENTS.md` | `AGENTS.md` at the repo root (append if one exists) |
| ChatGPT | `chatgpt/custom-instructions.md` | Custom GPT or Project instructions |
| Gemini | `gemini/GEMINI.md` | Gem instructions or `GEMINI.md` |
| Other agents | `generic/system-prompt.md` | System prompt |

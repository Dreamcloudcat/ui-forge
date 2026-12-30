# Changelog

All notable changes to this project are documented here. The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and versions follow [Semantic Versioning](https://semver.org/).

## [0.2.0] - 2026-12-30

### Added

- 15 UI pattern cards in `knowledge/patterns/`, each with use cases, user tasks, hierarchy, layout, components, interactions, 8 states, mobile, accessibility, anti-patterns, and an acceptance checklist.
- `core/ui-rules.md` with structure, visual, states, responsive, code, and quality-gate rules.
- `core/anti-patterns.md` with 13 banned visual patterns referenced by id from pattern cards.
- `skill/SKILL.md` six-step process with fixed output sections: UI brief, Design spec, Implementation, QA.
- `tokens/tokens.json` covering spacing, radius, color, typography, elevation, breakpoint, size, motion, focus, contrast, and timing.
- `schemas/ui-spec.schema.json` with all 8 required states.
- Deterministic build (`src/build-context.mjs`) producing `dist/ui-knowledge.md`, `dist/ui-skill.md`, platform adapters, and `dist/build-info.json` with source hashes.
- Platform adapters for Claude Code, Cursor, Codex, ChatGPT, Gemini, and generic agents.
- Validator (`src/validate.mjs`) and tests with `node:test`.
- Release packaging (`src/prepare-release.mjs`) with zip, sha256, and per-file `SHA256SUMS`.
- GitHub Actions workflows for validation and tagged releases.
- Contributor, security, architecture, installation, and release docs.

### Changed

- Default values in rule files now reference tokens (`{{token.path}}`) and are resolved at build time, so rules and tokens cannot disagree.

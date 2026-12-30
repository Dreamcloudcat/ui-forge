# Changelog

All notable changes to this project are documented here. The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and versions follow [Semantic Versioning](https://semver.org/).

## [Unreleased]

### Added

- Website built by `npm run site` and deployed to GitHub Pages by `.github/workflows/pages.yml`. It shows every pattern card, the core rules, and the tokens, and has a state bench where three live demos (data table, sign-in, settings) switch through all eight states.
- `dist/tokens.css`: tokens as CSS custom properties with a reduced-motion override. Included in the release.
- Validator checks token color contrast against `contrast.text` and `contrast.ui`, and validates `examples/*.spec.json` against the schema.
- `npm run preview` serves the built site locally.
- Tests for the Markdown renderer, site build, schema validator, and contrast check.

### Changed

- The release zip now includes `examples/` and `tokens.css`.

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

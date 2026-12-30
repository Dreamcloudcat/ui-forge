# Contributing

## Setup

Requires Node.js 20 or later.

```bash
npm ci
npm run check
```

## Rules for changes

- Edit sources only: `core/`, `knowledge/`, `skill/`, `adapters/`, `tokens/`, `schemas/`. Never edit `dist/` by hand.
- Run `npm run build` after any source change and commit the updated `dist/`. CI fails if `dist/` is stale.
- Do not hard-code a value that a token defines. Write `{{spacing.4}}`, not `16px`.
- Write rules as actions with numbers, conditions, or a way to check them. "Make it clean" is not a rule; "Space between groups is at least twice the space inside a group" is.
- Keep one consistent term per concept across files.

## Adding a pattern card

1. Create `knowledge/patterns/<id>.md`. The file name must equal the `id`.
2. Start with this frontmatter:

   ```yaml
   ---
   id: pattern-name
   title: Pattern name
   tags: [pattern, interaction]
   priority: high
   applies_to: [desktop, mobile]
   anti_patterns: [generic-card-grid]
   ---
   ```

3. Use exactly one `#` heading, then these `##` sections: When to use, Primary user tasks, Information hierarchy, Recommended layout, Components, Core interactions, States, Mobile, Keyboard and accessibility, Anti-patterns, Acceptance checklist.
4. The States section is a table with rows for loading, empty, populated, error, disabled, success, focus, and mobile.
5. Every id in `anti_patterns` must be a `##` heading in `core/anti-patterns.md`.
6. Run `npm run check`.

## Adding a live demo

1. Add `examples/demos/<name>.html`. Link `../../dist/tokens.css`, `_shared.css`, and `_states.js`, and use token variables instead of literal values.
2. Add `<meta name="ui-forge:pattern" content="<pattern id>">` and a `<title>` of the form `Screen name · UI Forge demo`.
3. Set `window.DEMO_STATES` to one entry per state (`loading`, `empty`, `populated`, `error`, `disabled`, `success`, `focus`, `mobile`), each with a one-sentence `note`, and define `window.renderState(id)`.
4. Run `npm run site && npm run preview` and step through every state, including Mobile.

## Pull requests

- One topic per pull request.
- Fill in the pull request template.
- Add a `CHANGELOG.md` entry under an `## [Unreleased]` heading.

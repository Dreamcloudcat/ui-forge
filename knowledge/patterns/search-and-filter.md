---
id: search-and-filter
title: Search and filter
tags: [pattern, navigation, collection]
priority: high
applies_to: [desktop, mobile]
anti_patterns: [spinner-only-loading, pill-everything, modal-overuse]
---

# Search and filter

## When to use

- A collection has more than about 20 items and users look for specific ones.
- Users narrow by known attributes (status, date, owner, category).
- Pair with `data-table` or a results list.

## Primary user tasks

1. Type a query and see matching results.
2. Narrow results by attributes.
3. See which filters are active and remove them.
4. Share or return to the same result set.

## Information hierarchy

1. Search input, full width of the results column.
2. Active filters as removable chips with "Clear all".
3. Result count ("42 results for "invoice"").
4. Results.
5. Filter panel: left sidebar on desktop, disclosure on mobile.

## Recommended layout

- `sidebar-main`: filter panel {{size.sidebar}} wide at ≥ {{breakpoint.lg}}, results in main.
- Below {{breakpoint.lg}}: a "Filters (n)" button above results opens a full-height drawer.
- Search input height {{size.control-height}}; {{spacing.3}} between search, chips, and count.

## Components

| Component | Element | Purpose |
| --- | --- | --- |
| Search | `form role="search"` with `label` and `input type="search"` | Query entry |
| Filter group | `fieldset` with `legend` and checkboxes or radios | Attribute narrowing |
| Date range | Two `input type="date"` with labels | Range narrowing |
| Active filter chip | `button` with "Remove <filter>" accessible name | Remove one filter |
| Result count | `p` inside `div role="status"` | Announces updated count |

## Core interactions

- Typing updates results after {{timing.search-debounce}} of inactivity; Enter submits immediately.
- Filter changes apply immediately on desktop; on mobile drawer, apply on "Show <n> results".
- Each filter option shows the count it would return when cheap to compute; options with 0 are shown disabled with "(0)".
- Query and filters are in the URL; browser Back restores the previous result set.
- Search matches are highlighted in results with `mark`.

## States

| State | Behavior |
| --- | --- |
| loading | Previous results stay with reduced opacity (0.6) and `aria-busy="true"`; a thin progress bar sits above results. |
| empty | No query yet: show recent or popular items. No results: "No results for "<query>"." with suggestions: check spelling, remove filters (each a button). |
| populated | Count and results; highlighted matches. |
| error | "Search is unavailable. Try again." with "Retry"; query and filters preserved. |
| disabled | Filter options with zero results are disabled with "(0)" count; never hide an active filter. |
| success | Result count updates in the `role="status"` region so screen readers hear "42 results". |
| focus | After applying mobile filters, focus moves to the result count. |
| mobile | Search full width at top; "Filters (n)" button; drawer with sticky "Show <n> results" and "Clear" footer. |

## Mobile

- Filter drawer covers the screen, has a heading and a close button, and traps focus.
- Footer actions are sticky with {{size.target-min}} height.
- Active filter chips scroll horizontally in one row.

## Keyboard and accessibility

- Search region uses `role="search"` (or `search` element) and has a visible or visually hidden label.
- Typeahead suggestions follow the combobox pattern: arrow keys move, Enter selects, Escape closes.
- Result count updates through one polite live region, not per-keystroke announcements of every result.
- Chip remove buttons have names like "Remove filter: Status Paid".

## Anti-patterns

- Clearing the query when filters change.
- Filters in a modal on desktop (`modal-overuse`).
- Results replaced by a spinner on every keystroke.
- Hiding filters that produce zero results while they are active.

## Acceptance checklist

- [ ] Query and filters persist in the URL and survive reload and Back.
- [ ] Debounce of {{timing.search-debounce}} on typing; Enter searches immediately.
- [ ] Active filters visible and individually removable, plus "Clear all".
- [ ] No-results state offers concrete next actions.
- [ ] Result count is announced via `role="status"`.
- [ ] Mobile drawer traps focus, closes on Escape, returns focus to the trigger.

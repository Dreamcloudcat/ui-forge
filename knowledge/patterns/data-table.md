---
id: data-table
title: Data table
tags: [pattern, data, collection]
priority: high
applies_to: [desktop, mobile]
anti_patterns: [floating-cards, spinner-only-loading, decorative-emoji]
---

# Data table

## When to use

- Users compare items across 3 or more attributes, sort, or act on several items at once.
- Items share the same attributes.
- Do not use for fewer than 3 attributes or for items users browse visually; use a list or grid.

## Primary user tasks

1. Find a specific row by scanning, sorting, or filtering.
2. Compare values across rows in one column.
3. Open a row to see detail.
4. Act on one or many rows (edit, delete, export).

## Information hierarchy

1. Table title and total count ("Invoices, 1,284").
2. Search and filters, then bulk actions when rows are selected.
3. Identifying column first (name, ID), left-aligned.
4. Columns ordered by how often users compare them.
5. Row actions in the last column.
6. Pagination or "Load more" below the table, with current range ("1–50 of 1,284").

## Recommended layout

- Full content width. Table header row is sticky on vertical scroll.
- Cell padding {{spacing.2}} vertical and {{spacing.3}} horizontal; row height at least {{size.control-height}}.
- Text left-aligned; numbers right-aligned with tabular figures (`font-variant-numeric: tabular-nums`).
- Table sits inside a wrapper with `overflow-x: auto` so only the table scrolls horizontally.

## Components

| Component | Element | Purpose |
| --- | --- | --- |
| Table | `table`, `caption`, `thead`, `th scope="col"` | Tabular data with header semantics |
| Sort control | `button` inside `th`, `aria-sort` on `th` | Sorts by column |
| Row select | `input type="checkbox"` with label naming the row | Selects for bulk action |
| Bulk action bar | `div role="region"` with `aria-label` | Shows selected count and actions |
| Pagination | `nav aria-label="Pagination"` | Moves between pages |

## Core interactions

- Clicking a sortable header toggles ascending, descending; `aria-sort` reflects the current state.
- Selecting rows shows a bulk bar with "<n> selected" and actions; "Select all" selects the current page and then offers "Select all <total>".
- Clicking the identifying cell opens detail; the whole row is not a link unless rows have no other controls.
- Destructive bulk actions ask for confirmation naming the count.
- Sort, filters, and page persist in the URL.

## States

| State | Behavior |
| --- | --- |
| loading | Header stays visible; body shows 5 skeleton rows at full row height. Table wrapper has `aria-busy="true"`. |
| empty | No data: "No invoices yet." with "Create invoice" button. No results: "No invoices match these filters." with "Clear filters". |
| populated | Long text truncates with ellipsis and full value in `title` and detail view. Empty cells show "—" with `aria-label="None"`. |
| error | "Couldn't load invoices." with "Retry" above the table; previous data stays if it existed. |
| disabled | Row actions the user cannot perform are omitted; bulk actions not allowed for the selection explain why on focus. |
| success | After a bulk action: status message "3 invoices archived" with "Undo" for {{timing.toast-min}}. |
| focus | Tab reaches sort buttons, checkboxes, links, and row actions in reading order. |
| mobile | Below {{breakpoint.sm}}, keep the table with horizontal scroll if comparison matters; otherwise render each row as a stacked list item with label–value pairs. |

## Mobile

- Default: table scrolls horizontally inside its wrapper; identifying column is sticky left.
- Optional: stacked rows with the identifying value as the heading and at most 4 label–value pairs.
- Bulk action bar becomes fixed to the bottom with {{size.target-min}} touch targets.
- Filters move into a "Filters" disclosure showing the active filter count.

## Keyboard and accessibility

- Use a native `table`, not `div` grids. Use `role="grid"` only if cells are individually editable with arrow-key navigation.
- Every checkbox label includes the row name: "Select invoice INV-204".
- Sort buttons announce the column and direction.
- The table `caption` names the data and is visually hidden only if a visible heading already labels it via `aria-labelledby`.

## Anti-patterns

- Each row as a shadowed card on desktop (`floating-cards`).
- Status shown only by colored dots.
- Replacing the table with a spinner while sorting (`spinner-only-loading`).
- Hiding columns on mobile without a way to see their values.

## Acceptance checklist

- [ ] Native `table` with `th scope="col"` and `caption` or `aria-labelledby`.
- [ ] Numbers right-aligned with tabular figures.
- [ ] Sort state reflected in `aria-sort` and in the URL.
- [ ] Separate copy for no-data and no-results empty states.
- [ ] Bulk destructive actions confirm with the count and offer undo where possible.
- [ ] Page does not scroll horizontally at 320px; only the table wrapper does.
- [ ] All row actions reachable by keyboard.

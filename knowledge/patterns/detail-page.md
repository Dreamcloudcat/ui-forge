---
id: detail-page
title: Detail page
tags: [pattern, data, record]
priority: high
applies_to: [desktop, mobile]
anti_patterns: [floating-cards, decoration-over-hierarchy, generic-card-grid]
---

# Detail page

## When to use

- Users view and act on one record: an order, a customer, a ticket, a file.
- Reached from a list, search, link, or notification.

## Primary user tasks

1. Confirm this is the right record.
2. Read its key attributes and current status.
3. Take the next action on it.
4. See related records and history.

## Information hierarchy

1. Breadcrumb or back link to the source list.
2. Record title, identifier, and status.
3. Primary action and up to 2 secondary actions; others in a "More" menu.
4. Key attributes (5 to 8) as a description list.
5. Main content: line items, body, or preview.
6. Related records and activity history.

## Recommended layout

- `sidebar-main` reversed at ≥ {{breakpoint.lg}}: main content left (about two thirds), metadata aside right (about one third).
- Below {{breakpoint.lg}}: single column; metadata after the header.
- Header region separated from content by {{spacing.6}}; sections by {{spacing.6}} with `h2` headings.

## Components

| Component | Element | Purpose |
| --- | --- | --- |
| Breadcrumb | `nav aria-label="Breadcrumb"` with `ol` | Return path |
| Status | Text label with icon, not color only | Current state |
| Attributes | `dl` with `dt`/`dd` | Key facts |
| More actions | Menu button pattern | Less frequent actions |
| History | `ol` with `time datetime` | Audit trail |
| Tabs | Tabs pattern, only if sections are independent and long | Split long content |

## Core interactions

- Primary action reflects the record's state (for "Draft": "Send"; for "Sent": "Record payment").
- Inline edit for single attributes when users edit them often; otherwise an "Edit" page.
- Destructive actions confirm with the record name.
- Copy buttons next to identifiers users paste elsewhere.
- Previous/next record navigation when users work through a list.

## States

| State | Behavior |
| --- | --- |
| loading | Header and attribute skeletons at final size; breadcrumb renders immediately. |
| empty | Optional sections with no data show one line: "No notes yet." with "Add note". |
| populated | Long titles wrap to 2 lines max on mobile, full text available. |
| error | Not found: "This order doesn't exist or was deleted." with link to the list. Load failure: "Couldn't load order." with "Retry". |
| disabled | Actions not allowed in the current state are omitted from the header; the reason appears if users expect them ("Can't refund: payment pending"). |
| success | After an action, status updates in place and a status message confirms it with Undo when reversible. |
| focus | After inline edit save, focus returns to the edited value. |
| mobile | Title, status, primary action, then attributes, then content. Secondary actions in "More". |

## Mobile

- Header actions collapse to primary button plus "More" menu.
- Attribute list switches to label above value.
- Tabs become a `select` or stacked sections if more than 3.

## Keyboard and accessibility

- `h1` is the record title; each section uses `h2`.
- Status text is readable by screen readers ("Status: Overdue").
- Menu button follows the menu pattern: Enter/Space opens, arrows move, Escape closes and returns focus.
- Copy buttons announce "Copied" through `role="status"`.

## Anti-patterns

- Each attribute in its own shadowed card (`floating-cards`).
- Colored banners as the only status indicator.
- More than 3 visible header buttons.

## Acceptance checklist

- [ ] Title, identifier, status, and primary action visible at 375×667 without scroll.
- [ ] Attributes use `dl`.
- [ ] Not-found and load-error states are different.
- [ ] Primary action matches the record's status.
- [ ] Destructive actions confirm with the record name.
- [ ] Back link returns to the list with previous filters intact.

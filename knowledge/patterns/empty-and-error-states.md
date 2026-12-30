---
id: empty-and-error-states
title: Empty and error states
tags: [pattern, state, feedback]
priority: high
applies_to: [desktop, mobile]
anti_patterns: [decorative-emoji, spinner-only-loading, gradient-hero]
---

# Empty and error states

## When to use

- Any view that can have no content, fail to load, or reject user input. Every other pattern uses these rules for its empty and error states.

## Primary user tasks

1. Understand why there is nothing here or what went wrong.
2. Know the one action that fixes it.
3. Keep any work they already did.

## Information hierarchy

1. Short heading stating the situation ("No projects yet", "Couldn't save changes").
2. One sentence on why or what to do.
3. One primary action that resolves it.
4. Optional secondary link (help article, contact support).

## Recommended layout

- Empty state replaces only the empty region, centered within it, max width 480px.
- Error state for a region sits where the content would be; for a field, below the field; for a page, at the top of `main`.
- Optional small illustration (max 120px tall) only if it explains the feature; never decorative.

## Components

| Component | Element | Purpose |
| --- | --- | --- |
| Empty region | `section` with `h2`, `p`, button | Explain and fill |
| Inline error | `p` linked via `aria-describedby` | Field-level problem |
| Region error | `div role="alert"` with retry button | Load failure |
| Page error | `main` with `h1`, explanation, links | 404, 403, 500 |
| Offline banner | `div role="status"` | Connectivity |

## Core interactions

- Distinguish these empties, each with its own copy:
  - First use: explain value and offer "Create <thing>".
  - No results: echo the query or filters and offer "Clear filters".
  - Cleared: "All done" with no action needed.
  - No permission: say who can grant access.
- Error copy structure: what happened, why if known, what to do. No error codes alone; codes go in a secondary "Details" disclosure.
- Transient errors offer Retry; retry with exponential backoff for automatic retries, max 3.
- Never discard user input on error.

## States

| State | Behavior |
| --- | --- |
| loading | Before an empty state is shown, data must have finished loading; never flash "No items" during load. |
| empty | One of the four empty types above, with matching copy and action. |
| populated | Not applicable: this pattern covers the absence of content. |
| error | Field, region, or page level as above; 404 offers search and home; 403 names how to request access; 500 offers retry and status page link. |
| disabled | Actions unavailable because of permissions are replaced by the "No permission" empty with who to ask. |
| success | After the fixing action, the region shows content and a status message confirms it. |
| focus | Page-level errors move focus to the `h1`; region errors do not steal focus unless caused by the user's action. |
| mobile | Same content; action button full width; illustrations hidden below {{breakpoint.sm}} if they push the action below the fold. |

## Mobile

- Keep the heading, sentence, and action visible at 375×667 without scrolling.
- Offline: show a persistent banner and queue actions when possible.

## Keyboard and accessibility

- `role="alert"` only for errors caused by the user's last action or that block the task.
- Error text is not color-only; include an icon with text and the word "Error" for screen readers where needed.
- Retry buttons have specific names ("Retry loading invoices").

## Anti-patterns

- Blank region with no message.
- "Oops! Something went wrong 😢" with no action (`decorative-emoji`).
- Full-page illustrations for a simple empty list.
- Showing "No items" before loading completes.

## Acceptance checklist

- [ ] Every data region defines first-use, no-results, and error copy.
- [ ] Every empty and error state offers a next action.
- [ ] Error messages state what to do, not only what failed.
- [ ] User input preserved on every error.
- [ ] No empty-state flash during loading.
- [ ] 404, 403, and 500 pages each have distinct copy and actions.

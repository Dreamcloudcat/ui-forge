---
id: notifications
title: Notifications
tags: [pattern, feedback, messaging]
priority: medium
applies_to: [desktop, mobile]
anti_patterns: [decorative-emoji, heavy-effects, modal-overuse]
---

# Notifications

## When to use

- Telling users about events: system messages after their action (toasts), persistent page messages (banners), and an inbox of events from others (notification center).

## Primary user tasks

1. Notice what needs attention without being interrupted unnecessarily.
2. Understand what happened and act on it.
3. Clear or mark notifications as read.
4. Control which notifications they receive.

## Information hierarchy

1. Unread count on the bell button.
2. In the center: unread first, grouped by Today, Earlier.
3. Each item: actor, action, object, time, and a link to the object.
4. "Mark all as read" and a link to notification settings.

## Recommended layout

- Notification center: popover 360px wide, max height 480px, from a header button; "View all" page for history.
- Toasts: bottom-left or bottom-center stack, max 3 visible, {{spacing.4}} from the edge.
- Banners: full width at top of the affected region, below the header.

## Components

| Component | Element | Purpose |
| --- | --- | --- |
| Bell | `button` with `aria-label="Notifications, 3 unread"` | Open center |
| Center | Non-modal popover with `h2` and `ul` | List events |
| Item | `li` with link, `time datetime` | One event |
| Toast | `div role="status"` (or `role="alert"` for errors) | Brief feedback |
| Banner | `div role="region"` with `aria-label` or `role="alert"` if urgent | Persistent message |

## Core interactions

- Toasts stay at least {{timing.toast-min}}, pause on hover and focus, and have a close button. Toasts with an action (Undo) stay until dismissed or 10 seconds.
- Opening an item marks it read and navigates to the object.
- Errors that block the task are inline or banners, never only a toast.
- Batch repeated events ("Ana and 4 others commented").

## States

| State | Behavior |
| --- | --- |
| loading | Center shows 3 skeleton items. |
| empty | "You're all caught up." with a link to notification settings. |
| populated | Unread items have a text "Unread" label for screen readers and a dot visually. |
| error | "Couldn't load notifications." with "Retry" inside the center. |
| disabled | Not applicable: no disabled controls in the center. |
| success | "All marked as read" status after bulk action. |
| focus | Opening the center moves focus to its heading; Escape closes and returns focus to the bell. |
| mobile | Center is a full page; toasts span the width minus {{spacing.4}} margins above any bottom navigation. |

## Mobile

- Bell opens a full-screen notifications page.
- Toasts do not cover the primary action; position above bottom navigation.

## Keyboard and accessibility

- Toast container is a live region that exists in the DOM before messages are added.
- Never move focus to a toast; make toast actions also available elsewhere (Undo in the item's menu).
- Unread state is conveyed in text, not only a dot.

## Anti-patterns

- Toasts that disappear in under {{timing.toast-min}}.
- Confirmation modals for success messages (`modal-overuse`).
- Animated bouncing bells (`heavy-effects`).

## Acceptance checklist

- [ ] Bell accessible name includes unread count.
- [ ] Toasts last at least {{timing.toast-min}}, pause on hover and focus, are dismissible.
- [ ] Toast container is a live region present at page load.
- [ ] Blocking errors are not toast-only.
- [ ] Each notification links to its object.
- [ ] Empty state links to settings.

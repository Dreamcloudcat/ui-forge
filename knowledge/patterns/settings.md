---
id: settings
title: Settings
tags: [pattern, configuration, form]
priority: medium
applies_to: [desktop, mobile]
anti_patterns: [floating-cards, decorative-emoji, pill-everything]
---

# Settings

## When to use

- Users configure account, workspace, or product behavior.
- Changes are infrequent; findability matters more than speed.

## Primary user tasks

1. Find a specific setting.
2. Understand what it does and its current value.
3. Change it and know it took effect.
4. Avoid changing something dangerous by accident.

## Information hierarchy

1. Settings navigation grouped by object (Profile, Workspace, Billing, Notifications, Security).
2. Section title and one-line description.
3. Settings, each with label, current value, and help text.
4. Danger zone at the bottom of its section, visually separated.

## Recommended layout

- `sidebar-main`: section nav {{size.sidebar}} wide, content max width 720px.
- Each setting row: label and help text left, control right at ≥ {{breakpoint.md}}; stacked below.
- {{spacing.5}} between rows, 1px `color.border` divider between groups.

## Components

| Component | Element | Purpose |
| --- | --- | --- |
| Section nav | `nav` with links, `aria-current="page"` | Move between sections |
| Toggle | `button role="switch" aria-checked` or checkbox | Immediate on/off |
| Text setting | Form with label, input, Save | Value requiring confirmation |
| Danger action | Button with `color.danger` plus confirm dialog | Irreversible change |
| Settings search | `input type="search"` | Find setting by name |

## Core interactions

- Toggles apply immediately and confirm with "Saved". Text fields save per section with a "Save" button.
- Show unsaved changes indicator and warn before navigating away.
- Danger actions require typing the resource name or a second confirmation.
- Each section has a stable URL (`/settings/notifications`).

## States

| State | Behavior |
| --- | --- |
| loading | Controls render with skeletons; toggles never show a wrong default while loading. |
| empty | Lists inside settings (API keys, members) show "No API keys yet." with "Create key". |
| populated | Current value always visible; masked secrets show last 4 characters. |
| error | Failed toggle reverts to previous position with "Couldn't save. Try again." next to it. |
| disabled | Settings controlled by an admin or plan show "Managed by your admin" or "Available on Pro" with a link. |
| success | "Saved" text next to the control for {{timing.toast-min}}, announced via `role="status"`. |
| focus | Section nav link for the current page has `aria-current="page"`; focus moves to section `h1` on navigation. |
| mobile | Section nav becomes a list page; each section is its own screen with a back link. |

## Mobile

- Top level shows section list; tapping opens the section.
- Rows stack: label, help, then control at full width.
- Switches keep {{size.target-min}} hit area.

## Keyboard and accessibility

- Switches use `role="switch"` with `aria-checked`, or a native checkbox; Space toggles.
- Help text linked with `aria-describedby`.
- Danger dialogs focus the cancel button first.

## Anti-patterns

- Every setting inside its own card.
- Icons next to every section name (`decorative-emoji`).
- Auto-saving text fields on every keystroke without confirmation.
- Danger actions styled like normal buttons.

## Acceptance checklist

- [ ] Every section has its own URL.
- [ ] Every setting shows its current value.
- [ ] Toggles save immediately and revert on failure with a message.
- [ ] Unsaved text changes warn before leaving.
- [ ] Danger actions are separated and require confirmation.
- [ ] Locked settings explain who or what controls them.

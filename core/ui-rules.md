---
id: core-ui-rules
title: UI Forge core rules
tags: [core, rules]
priority: high
applies_to: [desktop, mobile]
---

# UI Forge core rules

These rules apply to every screen. Pattern cards in `knowledge/patterns/` add detail but never override them. Values in double braces resolve from `tokens/tokens.json` at build time.

## Rule order

Work in this order. Do not start a later step until the earlier one is written down.

1. Name the primary user task as one sentence: "User can <verb> <object> <condition>".
2. List the content and actions that task needs, ranked by how often and how urgently they are used.
3. Choose the page structure from that ranking.
4. Apply visual style last, only to make the ranking readable.

## Structure

- The primary task and its main action are visible without scrolling at 1280×720 and at 375×667.
- One page has one primary action. Style it with `color.accent` ({{color.accent}}). Every other action uses secondary or text styling.
- Page title is the only `h1`. Headings descend without skipping levels.
- Group related controls and data. Put at most 7 top-level navigation items in view; move the rest under "More".
- Use landmarks: `header`, `nav`, `main`, `aside`, `footer`. One `main` per page.
- Put the content a user came for before supporting content in DOM order. Visual order matches DOM order.
- Every component must answer "which user task does this help?". If none, remove it.

## Visual

- Spacing uses only `spacing.*` steps: {{spacing.1}}, {{spacing.2}}, {{spacing.3}}, {{spacing.4}}, {{spacing.5}}, {{spacing.6}}, {{spacing.7}}, {{spacing.8}}.
- Space between groups is at least twice the space inside a group.
- Text uses `typography.family.sans` and sizes from `typography.size.*`. Body text is {{typography.size.md}} with line height {{typography.line-height.normal}}. Running text stays under {{typography.measure.max}}.
- Use at most 3 font sizes and 2 font weights in one view, excluding the page title.
- Color is neutral by default: `color.text`, `color.text-muted`, `color.border`, `color.surface`. Use `color.accent` only for the primary action, links, selection, and focus.
- Status colors (`color.danger`, `color.warning`, `color.success`) appear only on status. Pair each with an icon or text so color is never the only signal.
- Text contrast is at least {{contrast.text}}:1; large text and UI component edges at least {{contrast.ui}}:1.
- Corner radius defaults to `radius.md` ({{radius.md}}). Use `radius.full` only for avatars, toggles, and status dots.
- Static content sits flat on the page with a 1px `color.border` edge. Use `elevation.2` or `elevation.3` only for layers that float: menus, popovers, dialogs, toasts.
- Motion lasts {{motion.duration.fast}} to {{motion.duration.slow}} and explains a change of state or position. Under `prefers-reduced-motion: reduce`, durations are {{motion.reduced.duration}}.
- Every visual effect needs a product reason written in the Design spec. "Looks modern" is not a reason.
- The anti-patterns in `core/anti-patterns.md` are banned unless the brief gives a product reason.

## States

Every data-bearing view and every interactive component specifies all of these states. Write "not applicable" with a reason when a state cannot occur.

| State | Required content |
| --- | --- |
| loading | Skeleton or spinner shown only after {{timing.loading-indicator-delay}}. Layout does not shift when content arrives. Region has `aria-busy="true"`. |
| empty | Says why it is empty and gives the one action that fills it. First-use empty and no-results empty are different messages. |
| populated | Realistic content at realistic length, including the longest expected value. |
| error | Says what failed, what the user can do, and keeps user input. Offers retry when the failure is transient. Uses `role="alert"` only for errors that block the task. |
| disabled | Explains why the control is disabled, nearby or in a tooltip reachable by keyboard. Prefer leaving the control enabled and validating on submit. |
| success | Confirms the result in place or with a status message that lasts at least {{timing.toast-min}}, announced through `role="status"`. |
| focus | Visible ring: {{focus.ring-width}} solid {{focus.ring-color}} with {{focus.ring-offset}} offset on `:focus-visible`. Never `outline: none` without a replacement. |
| mobile | Layout below {{breakpoint.sm}} described explicitly. |

## Responsive

- Build mobile-first. Base styles target widths under {{breakpoint.sm}}; add `min-width` media queries at {{breakpoint.sm}}, {{breakpoint.md}}, {{breakpoint.lg}}, {{breakpoint.xl}}.
- The page works at 320px wide with no horizontal scroll except inside data tables and code blocks.
- Touch targets are at least {{size.target-min}} on touch devices and {{size.target-min-pointer}} for pointer input.
- Content max width is {{size.container-max}}, centered.
- Multi-column layouts collapse to one column in priority order, not source order of the desktop grid.
- Do not hide primary-task content on mobile. Move secondary content behind a disclosure instead.

## Code

- Use semantic HTML first: `button` for actions, `a` for navigation, `form` with `label` for inputs, `table` for tabular data, `dialog` for modal layers.
- Use native CSS with custom properties named after tokens, for example `--color-accent`. No CSS framework unless the brief names one.
- JavaScript only for behavior HTML and CSS cannot express. A static page ships no JavaScript.
- Every interactive element is reachable and operable with the keyboard alone, in a logical tab order. Custom widgets follow the WAI-ARIA Authoring Practices keyboard pattern for their role.
- Add ARIA only when no native element exists for the role. Never put `role="button"` on a `div` when `button` works.
- Every input has a visible `label`. Placeholder text is never the only label.
- Images that carry meaning have `alt` text; decorative images have `alt=""`.
- Modal dialogs trap focus, close on Escape, and return focus to the trigger.
- The deliverable runs as given: one HTML file, or the minimum files for the named stack. No placeholder functions, no "TODO: implement".

## Quality gates

An output fails QA if any item below fails. Report each failure; do not hide it.

- [ ] Primary task sentence is written and the primary action is visible at 375×667 and 1280×720.
- [ ] Exactly one primary-styled action per view.
- [ ] All 8 states are specified for each data-bearing view.
- [ ] All spacing, color, radius, and type values come from tokens.
- [ ] Text contrast is at least {{contrast.text}}:1.
- [ ] Every interactive element works with Tab, Shift+Tab, Enter, Space, and Escape where applicable.
- [ ] Focus is visible on every focusable element.
- [ ] No horizontal page scroll at 320px.
- [ ] No banned anti-pattern without a written product reason.
- [ ] Code runs without errors in the browser console.

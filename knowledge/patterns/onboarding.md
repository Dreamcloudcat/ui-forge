---
id: onboarding
title: Onboarding
tags: [pattern, flow, first-use]
priority: medium
applies_to: [desktop, mobile]
anti_patterns: [gradient-hero, decorative-emoji, modal-overuse, generic-card-grid]
---

# Onboarding

## When to use

- New users must provide setup data or reach a first useful result before the product is useful.
- Do not use product tours that only point at UI. Teach by having the user do the first real task.

## Primary user tasks

1. Understand how long setup takes.
2. Provide only the information needed now.
3. Reach a first useful result.
4. Skip or resume later.

## Information hierarchy

1. Step indicator: "Step 2 of 4" plus step names.
2. Step title stating the outcome ("Connect your bank").
3. The step's inputs.
4. Primary "Continue"; "Back" and "Skip for now" as secondary.

## Recommended layout

- `wizard`: centered column max width 560px; step indicator at the top.
- Keep 3 to 5 steps. Each step fits on one screen at 1280×720.
- After setup, land on the real product with a checklist of remaining optional steps.

## Components

| Component | Element | Purpose |
| --- | --- | --- |
| Step indicator | `ol` with `aria-current="step"` | Progress |
| Step form | `form` with `h1` per step | Input |
| Setup checklist | `ul` of links with done state in text | Remaining optional tasks |
| Skip | Text `button` | Defer non-required step |

## Core interactions

- Progress saves after each step; returning users resume at the last incomplete step.
- Back keeps entered data.
- Required steps cannot be skipped; optional ones say "Skip for now" and appear in the checklist.
- Prefill from data already known (invite, SSO profile).

## States

| State | Behavior |
| --- | --- |
| loading | Moving between steps shows the next step's skeleton; no full-screen spinner. |
| empty | First step explains total steps and time ("4 steps, about 3 minutes"). |
| populated | Returning user sees completed steps marked "Done" in text. |
| error | Step-level errors as in `form`; integration failures offer retry and "Do this later". |
| disabled | Future steps in the indicator are not links until reached. |
| success | Final step leads to the product with a confirmation and the first result visible. |
| focus | Focus moves to the new step's `h1` on each step change. |
| mobile | Step indicator shows "Step 2 of 4" text only; actions stacked full width. |

## Mobile

- Replace the step list with text progress plus a progress bar.
- Primary action at the bottom of content, not fixed over inputs.

## Keyboard and accessibility

- Step indicator uses `aria-current="step"`.
- Progress bar uses `progress` element with a label.
- Focus moves to the step heading on change so screen readers announce the new step.

## Anti-patterns

- Welcome carousels with illustrations and no input.
- Tooltip tours that block the UI (`modal-overuse`).
- Emoji in each step title.
- Asking for data not needed until later (company size, role) as required.

## Acceptance checklist

- [ ] 5 steps or fewer, total time stated on step 1.
- [ ] Progress persists across reloads.
- [ ] Back preserves data; optional steps are skippable.
- [ ] Focus moves to each new step heading.
- [ ] User ends on a real product screen with a first result.

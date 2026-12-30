---
id: form
title: Form
tags: [pattern, input, interaction]
priority: high
applies_to: [desktop, mobile]
anti_patterns: [placeholder-as-label, disabled-without-reason, pill-everything]
---

# Form

## When to use

- Users enter or edit structured data and submit it.
- Use a single page for up to about 12 fields. Above that, split into sections or use `onboarding`-style steps when later fields depend on earlier answers.

## Primary user tasks

1. Understand what is required before starting.
2. Fill in fields with the least typing.
3. Fix errors quickly.
4. Submit and know it worked.

## Information hierarchy

1. Form title and one-line purpose.
2. Fields in the order users know the answers, grouped with `fieldset` and `legend`.
3. Required marker convention stated once at the top ("All fields required unless marked optional").
4. Primary submit button at the end of the form; secondary "Cancel" as a text button.

## Recommended layout

- Single column. Max width 560px for the field column.
- Label above input. {{spacing.1}} between label and input, {{spacing.4}} between fields, {{spacing.6}} between groups.
- Input height {{size.control-height}}. Input width matches expected length (postcode narrower than address).
- Help text below the label, before the input, in `color.text-muted`.

## Components

| Component | Element | Purpose |
| --- | --- | --- |
| Text field | `label` + `input` with matching `for`/`id` | Free text |
| Choice of ≤ 5 | `fieldset` of radios | Single choice, all options visible |
| Choice of > 5 | `select` or combobox | Single choice from long list |
| Multiple choice | `fieldset` of checkboxes | Several options |
| Error summary | `div role="alert"` with links to fields | Lists errors after submit |
| Submit | `button type="submit"` | Sends the form |

## Core interactions

- Validate a field on blur only after the user has typed in it; validate all fields on submit.
- On submit with errors: show an error summary at the top, move focus to it, and link each error to its field.
- Inline error text sits below the input, starts with what to do ("Enter a date in the format DD/MM/YYYY").
- Use correct `type`, `inputmode`, and `autocomplete` attributes so the browser and keyboard help.
- Submit button stays enabled; show "Saving…" and set `aria-disabled="true"` while the request is in flight to prevent double submit.
- Warn before leaving with unsaved changes.

## States

| State | Behavior |
| --- | --- |
| loading | Edit forms show field skeletons until values load; do not show empty editable inputs that later fill in. |
| empty | New form: fields empty with sensible defaults preselected when one answer covers more than 80% of users. |
| populated | Edit form shows current values; changed fields are not marked unless a diff matters. |
| error | Error summary with count ("2 problems") plus inline messages; inputs get `aria-invalid="true"` and `aria-describedby` pointing to the message. All input is preserved. |
| disabled | Read-only values use plain text, not disabled inputs. A disabled field explains why next to it. |
| success | Redirect to the created item with a status message, or show "Saved" inline next to the button for {{timing.toast-min}}. |
| focus | First field is not auto-focused unless the form is the only task on the page. |
| mobile | Full-width inputs, submit button full width, font size at least {{typography.size.md}} to prevent iOS zoom. |

## Mobile

- Inputs and buttons full width; touch targets at least {{size.target-min}}.
- Use `inputmode="numeric"`, `type="email"`, `type="tel"` for the right keyboard.
- Do not fix the submit button to the bottom if it can cover the focused input.

## Keyboard and accessibility

- Every input has a visible `label`. Required fields use `required` and the visible "(optional)" convention for the rest.
- Radio groups move selection with arrow keys (native behavior).
- Error summary receives focus and uses links (`href="#field-id"`) to each invalid field.
- Do not use `tabindex` greater than 0.

## Anti-patterns

- `placeholder-as-label`.
- `disabled-without-reason`: greyed submit until the form is valid.
- Two-column field layouts for unrelated fields.
- Clearing the form after an error.

## Acceptance checklist

- [ ] Every input has a visible, programmatically linked label.
- [ ] Correct `type`, `inputmode`, and `autocomplete` on each input.
- [ ] Submit with errors moves focus to an error summary linking to each field.
- [ ] Inline errors use `aria-invalid` and `aria-describedby`.
- [ ] Submit is never disabled for validation; double submit is prevented.
- [ ] User input survives every error.
- [ ] Inputs are at least {{typography.size.md}} on mobile.

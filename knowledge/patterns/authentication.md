---
id: authentication
title: Authentication
tags: [pattern, form, security]
priority: high
applies_to: [desktop, mobile]
anti_patterns: [gradient-hero, glassmorphism, placeholder-as-label, disabled-without-reason]
---

# Authentication

## When to use

- Sign in, sign up, password reset, magic link, and two-factor verification screens.

## Primary user tasks

1. Sign in with the fewest steps.
2. Recover access when a password is forgotten.
3. Create an account with only required data.
4. Complete a second factor.

## Information hierarchy

1. Product name or logo, small.
2. Page title: "Sign in" or "Create account".
3. SSO buttons if offered, above the email form, separated by "or".
4. Email and password fields, "Forgot password?" link next to the password label.
5. Primary submit.
6. Switch link: "New here? Create an account".

## Recommended layout

- `centered` single column, max width 400px, top-aligned with {{spacing.8}} top margin on desktop.
- Plain `color.bg` background. No illustration beside the form unless the brief requires brand content.
- Fields {{spacing.4}} apart; submit full width of the column.

## Components

| Component | Element | Purpose |
| --- | --- | --- |
| Email | `input type="email" autocomplete="username"` | Identifier |
| Password | `input type="password" autocomplete="current-password"` or `new-password` | Secret |
| Show password | `button aria-pressed` | Reveal toggle |
| SSO button | `button` or `a` with provider name in text | Federated sign in |
| OTP | `input inputmode="numeric" autocomplete="one-time-code"` single field | Second factor |

## Core interactions

- Allow paste and password managers. Never split OTP into one input per digit.
- Sign-in error does not reveal whether the email exists: "Email or password is incorrect."
- Password rules shown before typing, checked live as the user types (each rule with a text status).
- Rate limiting shows the wait time: "Too many attempts. Try again in 5 minutes."
- After sign in, return the user to the page they requested.

## States

| State | Behavior |
| --- | --- |
| loading | Submit shows "Signing in…" and prevents double submit; fields stay readable. |
| empty | Fields empty; email prefilled if known from a previous session or invite link. |
| populated | Password manager autofill works; show-password toggle available. |
| error | Error summary at the top with `role="alert"`; email kept, password cleared only after a wrong-password error. |
| disabled | Submit not disabled for empty fields; validate on submit. Locked accounts explain how to unlock. |
| success | Redirect immediately. Reset email: "If an account exists for <email>, we sent a link." |
| focus | Email field focused on load, since signing in is the only task on the page. |
| mobile | Full-width fields, correct keyboard types, form fits above the keyboard at 375×667. |

## Mobile

- Keep the form at the top so the keyboard does not cover the submit button.
- Use `autocomplete` values so iOS and Android offer saved credentials and SMS codes.

## Keyboard and accessibility

- Enter submits from any field.
- Show-password button announces its state with `aria-pressed`.
- CAPTCHA, if required, offers a non-visual alternative.
- No time limit on the form; OTP expiry is shown and a resend link is available.

## Anti-patterns

- Split-screen gradient art beside the form (`gradient-hero`).
- Frosted glass card over a photo (`glassmorphism`).
- Placeholder-only labels.
- Disabling paste in password fields.

## Acceptance checklist

- [ ] Correct `autocomplete` on every field, including `one-time-code`.
- [ ] Password managers and paste work.
- [ ] Error messages do not reveal account existence.
- [ ] Rate-limit and lockout messages state what to do and when.
- [ ] User returns to the originally requested page after sign in.
- [ ] Form and submit visible above the mobile keyboard at 375×667.

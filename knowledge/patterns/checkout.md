---
id: checkout
title: Checkout
tags: [pattern, flow, form, payment]
priority: high
applies_to: [desktop, mobile]
anti_patterns: [placeholder-as-label, disabled-without-reason, modal-overuse, heavy-effects]
---

# Checkout

## When to use

- Users pay for a cart, plan, or order and need to finish with confidence.

## Primary user tasks

1. Confirm what they are buying and the total.
2. Enter contact, shipping, and payment details with minimum effort.
3. Fix errors without losing data.
4. Pay and receive confirmation.

## Information hierarchy

1. Order summary: items, quantities, subtotal, shipping, tax, total.
2. Contact (email), then shipping (if physical), then payment.
3. Primary "Pay <total>" button with the exact amount.
4. Trust details next to the button: refund policy link, secure payment note.

## Recommended layout

- `split` at ≥ {{breakpoint.lg}}: form left (about 60%), sticky order summary right.
- Below {{breakpoint.lg}}: collapsible "Order summary, <total>" at the top, form below.
- Single page with sections preferred over multi-step; if steps, 3 maximum.
- Remove site navigation except the logo and a back-to-cart link.

## Components

| Component | Element | Purpose |
| --- | --- | --- |
| Summary | `section` with `table` or `dl` | Cost breakdown |
| Address | Fields with `autocomplete="shipping street-address"` and related tokens | Shipping |
| Payment | Provider-hosted fields or `autocomplete="cc-number"` etc. | Card entry |
| Promo code | Disclosure with input and Apply | Discount |
| Pay button | `button type="submit"` showing total | Commit |

## Core interactions

- Show all costs before the pay button; no new fees after it.
- Address autocomplete is optional; manual entry is always available.
- Card number formats with spaces as typed and detects card type.
- Pay shows "Processing…" and prevents double submit; never reset the form on payment failure.
- Guest checkout available; account creation offered after purchase.

## States

| State | Behavior |
| --- | --- |
| loading | Summary and form render; payment fields show a skeleton until the provider loads. |
| empty | Empty cart: "Your cart is empty." with "Continue shopping"; checkout is not reachable. |
| populated | Saved addresses and payment methods preselected for signed-in users. |
| error | Payment declined: "Your card was declined. Try another card or contact your bank." Fields keep values; focus moves to the error. |
| disabled | Pay is not disabled for validation; it validates on submit. Out-of-stock items are flagged in the summary with "Remove". |
| success | Confirmation page with order number, email sent notice, and next steps. |
| focus | After an error, focus to the error summary; after promo apply, focus stays on the field with result announced. |
| mobile | Summary collapsed at the top with total visible; pay button full width at the end of the form. |

## Mobile

- Wallet buttons (Apple Pay, Google Pay) at the top of payment when available.
- Numeric keyboards for card, postcode, and phone.
- Total visible at the top and on the pay button.

## Keyboard and accessibility

- All fields labeled with correct `autocomplete`.
- Error summary pattern from `form`.
- Order total changes are announced via `role="status"` when promo or shipping changes.
- No time limits; if a reservation expires, warn 2 minutes ahead and offer to extend.

## Anti-patterns

- Disabled pay button until all fields are valid.
- Opening payment in a modal over the cart.
- Surprise fees on the confirmation step.
- Required account creation before payment.

## Acceptance checklist

- [ ] Total including tax and shipping visible before paying and on the button.
- [ ] Guest checkout available.
- [ ] Correct `autocomplete` on every field.
- [ ] Payment failure preserves all entered data.
- [ ] Double submit prevented.
- [ ] Confirmation shows order number and next steps.

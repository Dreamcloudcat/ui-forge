---
id: pricing
title: Pricing
tags: [pattern, marketing, decision]
priority: medium
applies_to: [desktop, mobile]
anti_patterns: [gradient-hero, floating-cards, heavy-effects, pill-everything]
---

# Pricing

## When to use

- Prospects compare plans and choose one, or existing customers upgrade.

## Primary user tasks

1. Find the plan that fits their size and needs.
2. Know the real total price, including billing period and taxes.
3. Compare features across plans.
4. Start the chosen plan or contact sales.

## Information hierarchy

1. Page title stating what is priced ("Pricing for teams").
2. Billing period switch (monthly/annual) with the saving stated as a number.
3. 2 to 4 plans side by side: name, who it is for, price, primary action, top 5 differentiators.
4. Full feature comparison table.
5. FAQ about billing, cancellation, and limits.

## Recommended layout

- Plans in equal columns at ≥ {{breakpoint.lg}}; content max width {{size.container-max}}.
- One plan may be marked "Most popular" with a text label and `color.accent` border, not a scaled or floating card.
- Comparison table below plans, using `data-table` rules.

## Components

| Component | Element | Purpose |
| --- | --- | --- |
| Billing switch | `fieldset` with 2 radios | Period selection |
| Plan | `section` with `h2` plan name | One option |
| Price | Text with currency, amount, period ("$12 per user / month") | Cost |
| Plan CTA | `a` styled as button | Start plan |
| Comparison | `table` with plans as columns | Detailed comparison |
| FAQ | `details`/`summary` | Answers objections |

## Core interactions

- Switching billing period updates all prices together; annual shows the monthly equivalent and the annual total.
- Plan CTA carries the chosen plan and period to checkout.
- Comparison table uses "Included" / "Not included" text, not only check icons.

## States

| State | Behavior |
| --- | --- |
| loading | Static page; if prices load dynamically, reserve their space. |
| empty | Not applicable: pricing always shows plans. If localized prices fail, show base currency with a note. |
| populated | Prices with currency and period; feature limits as numbers ("Up to 10 users"). |
| error | Price fetch failure: show cached prices with "Prices shown in USD." |
| disabled | Current plan for signed-in users shows "Current plan" instead of a CTA. |
| success | Not applicable on this page; success happens in `checkout`. |
| focus | Billing switch, then each plan's CTA in order. |
| mobile | Plans stack in order from smallest to largest; recommended plan first if the brief says so. Comparison table scrolls horizontally with sticky feature column. |

## Mobile

- Stacked plans with price and CTA at the top of each.
- Comparison table: sticky first column, or a plan selector that shows one plan's column at a time.

## Keyboard and accessibility

- "Most popular" is text inside the plan, not only a visual badge.
- Check and cross icons have text alternatives.
- Price includes the period in the same text node so it reads as one phrase.

## Anti-patterns

- Middle plan scaled up with glow (`heavy-effects`).
- Gradient background on the recommended plan.
- Hiding the price behind "Contact us" on all plans when prices exist.
- Strikethrough fake discounts.

## Acceptance checklist

- [ ] Every price states currency and period.
- [ ] Annual saving is a specific number or percentage.
- [ ] Comparison uses text, not icons alone.
- [ ] Plan CTA passes plan and period to checkout.
- [ ] Mobile shows each plan's price and CTA without horizontal page scroll.

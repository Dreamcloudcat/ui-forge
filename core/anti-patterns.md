---
id: core-anti-patterns
title: Banned visual anti-patterns
tags: [core, anti-pattern]
priority: high
applies_to: [desktop, mobile]
---

# Banned visual anti-patterns

Each heading below is an anti-pattern id. Pattern cards reference these ids in their `anti_patterns` frontmatter. An output may use one only when the brief states a product reason, and the Design spec must quote that reason.

## gradient-hero

Large purple-to-blue or multi-hue gradients as page or section backgrounds. Replace with `color.bg` or `color.surface-subtle` and let the headline carry the section.

## glassmorphism

Translucent panels with `backdrop-filter: blur()`. They lower text contrast and hide what is behind them. Use an opaque `color.surface` with a `color.border` edge.

## pill-everything

`radius.full` on buttons, inputs, cards, and tags alike. Pill shapes signal toggles and status; on everything they erase that signal. Default to `radius.md`.

## floating-cards

Cards with shadows and hover lift around content that has no reason to be a separate object. Use cards only for items a user picks, moves, or opens. Otherwise use sections separated by spacing and headings.

## decorative-emoji

Emoji or icons added next to headings and list items for decoration. Use an icon only when it is a recognized control symbol (search, close, menu) or it speeds up scanning a repeated list.

## vanity-metrics

Stat tiles with large numbers that no user decision depends on. A metric earns a tile only if the Design spec names the decision it supports and the comparison it needs (target, previous period, or threshold).

## heavy-effects

Stacked shadows, glow, noise textures, and animated gradients. Use `elevation.*` tokens only for floating layers.

## decoration-over-hierarchy

Using color blocks, borders, and illustrations to separate content instead of order, headings, and spacing. If removing all color would make the page confusing, the hierarchy is broken.

## generic-card-grid

A 3- or 4-column grid of identical feature cards with icon, title, and one sentence. Replace with content specific to the product: a screenshot with captions, a comparison, or a short list.

## placeholder-as-label

Using placeholder text as the only label for an input. The label disappears while typing and has low contrast.

## spinner-only-loading

A centered spinner that replaces the whole view while data loads. Keep the layout and show skeletons or inline progress in the region that is loading.

## modal-overuse

Opening a modal for content that could be inline, a page, or a drawer. Modals are for short, blocking decisions.

## disabled-without-reason

A disabled primary button with no explanation of what the user must do to enable it.

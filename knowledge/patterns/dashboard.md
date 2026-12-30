---
id: dashboard
title: Dashboard
tags: [pattern, data, overview]
priority: high
applies_to: [desktop, mobile]
anti_patterns: [vanity-metrics, generic-card-grid, floating-cards, heavy-effects]
---

# Dashboard

## When to use

- Users return regularly to check whether something needs attention and then act on it.
- The data has a target, threshold, or previous period to compare against.
- Do not use when the user has one task with one object. Use `detail-page` or `data-table` instead.

## Primary user tasks

1. See within 5 seconds whether anything needs attention.
2. Open the item that needs attention.
3. Compare a metric against its target or previous period.
4. Change the time range or scope.

## Information hierarchy

1. Attention items: alerts, items over threshold, overdue work. Shown first, with a count.
2. 2 to 4 key metrics, each with comparison (delta vs. previous period or target) and the decision it supports.
3. One primary chart or table for the main trend.
4. Secondary detail: breakdowns, recent activity.
5. Global controls (time range, scope) sit above the content they filter.

## Recommended layout

- `sidebar-main` for apps with navigation; `single-column` for embedded summaries.
- Content max width {{size.container-max}}. Grid with {{spacing.5}} gap.
- Metrics row: 2 to 4 equal columns at ≥ {{breakpoint.lg}}, 2 columns at ≥ {{breakpoint.sm}}, 1 column below.
- Main chart spans full content width; secondary panels in 2 columns at ≥ {{breakpoint.lg}}.

## Components

| Component | Element | Purpose |
| --- | --- | --- |
| Attention list | `section` with `ul` | Lists items needing action, each a link |
| Metric | `section` with `h2` label, value, delta text | Shows value plus comparison |
| Time range | `select` or segmented `fieldset` of radios | Scopes all metrics |
| Trend chart | `figure` with `figcaption` and data table fallback | Shows change over time |
| Recent activity | `ol` | Shows latest changes, link to full feed |

## Core interactions

- Changing time range updates all panels together and is reflected in the URL query.
- Each metric and attention item links to the filtered list behind it.
- Chart points show exact values on hover and focus.
- Panels load independently; one failing panel does not block others.

## States

| State | Behavior |
| --- | --- |
| loading | Each panel shows a skeleton the size of its content after {{timing.loading-indicator-delay}}. Panel has `aria-busy="true"`. |
| empty | First use: "No data yet. Connect a source to see metrics." with a primary "Connect source" button. Range empty: "No activity between <start> and <end>." |
| populated | Values formatted with units and thousands separators. Deltas show sign and direction in text ("+12% vs last week"). |
| error | Failed panel shows "Couldn't load <metric>." with a "Retry" button. Other panels stay visible. |
| disabled | Controls unavailable for the user's role are hidden, not disabled, unless discovery matters; then explain the required role. |
| success | After a range change, panel headings update to show the active range. No toast. |
| focus | Focus order: global controls, attention list, metrics, chart, secondary panels. |
| mobile | Attention list first, then metrics in 1 column, chart at full width with horizontal scroll inside the chart only. |

## Mobile

- Stack in hierarchy order: attention, metrics, main chart, secondary.
- Time range control becomes a full-width `select`.
- Charts keep a minimum height of 200px and drop secondary axes.
- Sidebar navigation collapses into a menu button in the header.

## Keyboard and accessibility

- Every chart has a text alternative: a summary sentence in `figcaption` and an accessible data table toggle.
- Deltas are not color-only: include sign and the words "up" or "down" for screen readers.
- Live-updating values do not use `aria-live` unless the user opted in; frequent announcements are noise.
- Tab order follows the visual order above.

## Anti-patterns

- `vanity-metrics`: tiles with no comparison and no linked action.
- `generic-card-grid`: 8 identical tiles with icons and big numbers.
- `floating-cards`: shadows on every panel. Use borders.
- Auto-rotating carousels of charts.

## Acceptance checklist

- [ ] Attention items appear before metrics in DOM and visual order.
- [ ] Every metric shows a comparison and links to its source list.
- [ ] Time range is in the URL and applies to all panels.
- [ ] Each panel has its own loading and error state.
- [ ] Every chart has a text summary and data table alternative.
- [ ] No more than 4 metrics in the top row.
- [ ] Layout is single-column with no page-level horizontal scroll at 320px.

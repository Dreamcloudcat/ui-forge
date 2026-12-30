---
id: activity-feed
title: Activity feed
tags: [pattern, collection, history]
priority: medium
applies_to: [desktop, mobile]
anti_patterns: [floating-cards, decorative-emoji, spinner-only-loading]
---

# Activity feed

## When to use

- Showing a chronological log of changes or events on a record, project, or workspace.
- Users audit who did what, or catch up on recent changes.

## Primary user tasks

1. See the latest changes first.
2. Find a specific past event.
3. Open the object an event refers to.
4. Add a comment if the feed supports it.

## Information hierarchy

1. Feed title and optional filter (All, Comments, Changes).
2. Events newest first, grouped by day headings.
3. Each event: actor, verb, object link, relative time with exact time available.
4. Changed values shown as "from → to" when relevant.
5. "Load older" at the end.

## Recommended layout

- Single column, max width 720px, inside a `detail-page` aside or its own page.
- Event rows {{spacing.3}} apart; day headings {{spacing.5}} above.
- Optional left timeline line using `color.border`, 1px.

## Components

| Component | Element | Purpose |
| --- | --- | --- |
| Feed | `ol` (ordered by time) | Event list |
| Day group | `h3` followed by `ol` | Time grouping |
| Event | `li` with `time datetime` | One event |
| Avatar | `img alt=""` beside the actor name in text | Recognition |
| Filter | Radio group or `select` | Narrow event types |
| Comment box | `form` with `textarea` and label | Add comment |

## Core interactions

- Relative times ("5 min ago") show the absolute time in `title` and in the `datetime` attribute.
- New events while viewing appear behind a "3 new updates" button instead of shifting content.
- Long comments truncate after 4 lines with "Show more".
- Load older appends below and keeps scroll position.

## States

| State | Behavior |
| --- | --- |
| loading | 4 skeleton event rows. |
| empty | "No activity yet. Changes to this project will appear here." |
| populated | Grouped by day; actor names and object names are links. |
| error | "Couldn't load activity." with "Retry"; loaded events stay. |
| disabled | Comment box hidden for users without permission, with "Only members can comment." |
| success | New comment appears at the top immediately (optimistic) and reverts with an error if saving fails. |
| focus | After "Load older", focus moves to the first newly loaded event. |
| mobile | Avatars shrink to 24px; times on their own line below the event text. |

## Mobile

- Filter becomes a `select`.
- Comment box sticks to the bottom only while focused.

## Keyboard and accessibility

- Use `ol` so screen readers announce position.
- "New updates" button is announced via `role="status"` when it appears.
- Avatars are decorative when the name is in text.

## Anti-patterns

- Each event as a separate shadowed card.
- Emoji per event type instead of clear verbs.
- Auto-inserting new events that move content under the reader.

## Acceptance checklist

- [ ] Newest first, grouped by day.
- [ ] Every event has actor, verb, object, and `time datetime`.
- [ ] New events do not shift content without user action.
- [ ] Load older keeps scroll position and moves focus to new items.
- [ ] Empty state explains what will appear.

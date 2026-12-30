---
id: marketing-landing
title: Marketing landing page
tags: [pattern, marketing, content]
priority: medium
applies_to: [desktop, mobile]
anti_patterns: [gradient-hero, generic-card-grid, glassmorphism, decorative-emoji, heavy-effects]
---

# Marketing landing page

## When to use

- A visitor arrives from an ad, search, or link and decides whether to try, buy, or contact.

## Primary user tasks

1. Understand within 5 seconds what the product does and who it is for.
2. See evidence it works (product screenshots, customer proof, numbers).
3. Take one conversion action.

## Information hierarchy

1. Headline: what the product does, in under 12 words, naming the user or outcome.
2. Subhead: how, in 1 to 2 sentences.
3. Primary CTA and one secondary link ("See how it works").
4. Real product screenshot or short demo.
5. 3 to 5 sections, each a specific capability with proof.
6. Social proof with names, roles, and companies.
7. Repeat CTA and FAQ.

## Recommended layout

- `single-column` sections, content max width {{size.container-max}}, text max width {{typography.measure.max}}.
- Sections separated by {{spacing.8}}. Alternate text/image sides only when it helps comparison.
- Header: logo, up to 5 nav links, sign-in link, primary CTA.

## Components

| Component | Element | Purpose |
| --- | --- | --- |
| Hero | `section` with `h1`, `p`, CTA `a` | Value proposition |
| Product media | `img` with `alt` or `video` with captions and no autoplay sound | Show the product |
| Feature section | `section` with `h2`, text, media | Explain one capability |
| Testimonial | `figure` with `blockquote` and `figcaption` | Proof |
| FAQ | `details`/`summary` | Objection handling |

## Core interactions

- CTA goes directly to sign-up or the next form; no interstitial.
- Videos do not autoplay with sound; autoplaying muted video has a pause control.
- Anchor links in the header scroll to sections and update focus.

## States

| State | Behavior |
| --- | --- |
| loading | Hero text renders without waiting for images; images have width and height to avoid layout shift. |
| empty | Not applicable: static content. |
| populated | Real copy at final length; no lorem ipsum. |
| error | Failed embedded form shows an email address or link fallback. |
| disabled | Not applicable: no disabled controls. |
| success | Inline form submissions replace the form with a confirmation and next step. |
| focus | Skip link to main content is the first focusable element. |
| mobile | Headline, subhead, CTA visible at 375×667; screenshot follows. |

## Mobile

- Header collapses to logo, CTA, and menu button.
- Headline at {{typography.size.2xl}} to {{typography.size.3xl}}; no text over images.
- Feature sections stack: heading, text, then media.

## Keyboard and accessibility

- Skip link to `main`.
- Media has meaningful `alt`; videos have captions.
- Motion respects `prefers-reduced-motion`.

## Anti-patterns

- Purple-blue gradient hero with abstract 3D shapes (`gradient-hero`).
- Grid of 6 icon cards with one-line benefits (`generic-card-grid`).
- Headline that does not name what the product does ("The future of work").
- Logo walls of companies that are not customers.

## Acceptance checklist

- [ ] Headline names the product category or outcome in under 12 words.
- [ ] Primary CTA visible at 375×667 and 1280×720 without scroll.
- [ ] At least one real product screenshot or demo.
- [ ] Testimonials include name and role.
- [ ] No layout shift from images (width and height set).
- [ ] Skip link present.

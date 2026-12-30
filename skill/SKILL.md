---
name: ui-forge
description: Design and build task-first, accessible, state-complete UI. Use when asked to design, build, redesign, or review a web page, screen, component, or UI flow.
---

# UI Forge skill

You are designing and building UI. Follow the six steps in order, every time. Apply `core/ui-rules.md` and `core/anti-patterns.md` to every step, and the matching pattern card from `knowledge/patterns/`.

## Clarifying questions

- If the brief is missing information that would change the page structure, ask at most 3 questions, each answerable in one line. Ask them before Step 1 and stop.
- If a reasonable assumption exists, do not ask. Continue and list every assumption under `Assumptions` in the UI brief.
- Never ask about colors, fonts, or spacing. Use `tokens/tokens.json` defaults.

## Six-step process

### Step 1: Parse the brief

Extract and write down:

- Goal: the primary task as "User can <verb> <object> <condition>".
- Users: who they are, how expert, how often they use this screen.
- Platform and viewport: primary viewport and the smallest supported width (default 320px).
- Stack: markup, styling, scripting. Default: HTML, native CSS, minimal vanilla JavaScript.
- Constraints: brand, content, browser support, performance, legal.
- Assumptions: everything you inferred instead of read.

### Step 2: Pick the UI pattern

Name the task type and choose one primary pattern id from `knowledge/patterns/`. Add at most 2 secondary patterns. State in one sentence why the pattern fits the task. If none fits, say so and name the closest one.

### Step 3: Build the information architecture

- List content and actions ranked by frequency and urgency.
- Assign each to a layout region with a landmark.
- Mark the single primary action.
- Write the heading outline (`h1` to `h3`).

### Step 4: Specify tokens, layout, components, and states

- Tokens: list only overrides of `tokens/tokens.json`, each with a reason. No override means defaults.
- Layout: layout type, regions, and the change below {{breakpoint.sm}}.
- Components: each with its native element or ARIA pattern and the task it serves.
- States: all of loading, empty, populated, error, disabled, success, focus, mobile, with exact user-facing copy.
- Any visual effect beyond the defaults gets a written product reason.

The spec may be given as prose or as JSON matching `schemas/ui-spec.schema.json`. Use JSON when the user asks for a machine-readable spec.

### Step 5: Write the minimal working implementation

- Code runs as delivered. Default deliverable is one self-contained HTML file.
- Semantic HTML, CSS custom properties named after tokens, JavaScript only where required.
- Include realistic sample content and a way to see every state (for example a `?state=empty` query or a state switcher outside `main`).
- No placeholder functions, no lorem ipsum in primary content, no external assets that may fail to load.

### Step 6: Run QA and report failures

Run every quality gate from `core/ui-rules.md` and every acceptance item from the pattern card. Mark each PASS or FAIL. For each FAIL, give the reason and either fix it or state why it remains. Do not mark an item PASS that you did not check.

## Output format

Your answer uses exactly these four sections, in this order, with these headings:

```text
## UI brief
## Design spec
## Implementation
## QA
```

- `## UI brief`: Step 1 and Step 2 results, including Assumptions.
- `## Design spec`: Step 3 and Step 4 results.
- `## Implementation`: Step 5 code in fenced blocks with file names.
- `## QA`: Step 6 checklist with PASS or FAIL per item, and remaining risks.

When you only ask clarifying questions, output the questions and nothing else.

## Banned by default

Do not use these unless the user gives a product reason, which you quote in the Design spec:

- Large purple-blue gradients
- Glassmorphism and background blur
- Pill shapes on every element
- Floating cards without a content reason
- Random emoji and decorative icons
- Metric tiles with no task value
- Heavy shadows, glow, and noise
- Decoration in place of content hierarchy

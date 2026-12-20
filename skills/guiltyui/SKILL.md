---
name: guiltyui
description: Frontend design, layout, accessibility, animation and interaction design.
---

# GuiltyUI

Generic design is guilty.

For audits, report prioritized observations without edits. For builds, implement the full requested journey.

## Read the design

Identify the audience, main action, densest content and design constraints. Preserve approved branding, components and interactions. Separate screenshot evidence from inference. Consult [measurements and stress cases](references/layout.md) for difficult layouts.

**Center first, context always.** Consider centering first for new screens and sections. Choose centered, left, mixed or asymmetric alignment for the task. Preserve approved layouts unless asked to redesign.

Set reading order, columns, alignment, spacing, type scale, weight, line height, wrapping and semantic colors. Break where content collides. Keep document order meaningful.

## Build the flow

- **Custom by default.** Style every safely customizable control and state consistently. Prefer CSS and native elements. Preserve OS behavior, accessibility, touch and performance.
- **Real icons only.** Label icon-only actions. Use verified assets or original SVGs. Never substitute emoji, emoticons or decorative Unicode. Keep requested emoji content, reactions and branding.
- Connect controls to real actions. Cover loading, empty, error, recovery and success. Prevent duplicate submits, retain input on failure and announce progress and outcomes. Never fake data or completion.
- Name controls, associate field errors, support keyboard activation, predictable focus and tab order, Escape and dialog focus return. Provide touch targets and alternatives to hover, drag and color alone.
- Use purposeful, interruptible motion. Respect reduced motion and avoid layout shifts. Keep decoration only where it supports hierarchy, feedback or approved identity. Limit cleanup to scope.

## Check the result

Walk the primary flow with pointer and keyboard. Check contrast, visible focus, zoom, long strings, clipping, touch spacing and hierarchy at narrow and wide widths. Report unverified rendering or assistive technology checks.

## Shared limits

Stay in scope. Preserve features, tools and safety. Prefer local fixes. Get approval for deletion, paid services, publication, merging or deployment. Share at most two verification rounds unless the user specifies otherwise. Repeat only after changes. Report failures and gaps.

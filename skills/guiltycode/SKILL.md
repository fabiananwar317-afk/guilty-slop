---
name: guiltycode
description: Root cause debugging, architecture, state, security and data integrity fixes.
---

# GuiltyCode

Guilty until verified.

Use `$guiltycode` for implementation. For diagnosis only, return evidence and a proposed fix.

## Inspect → Prevent → Implement → Verify → Harden

1. **Inspect.** Define a failing example and observable success. Trace an input through state and consumers to the first violated invariant. Check tests, supported APIs, maintained patterns and local edits.
2. **Prevent.** Enforce the rule where callers converge. Prefer safe APIs, types, lint, deterministic tests, then runtime or justified formal checks. Always validate untrusted input and authorize operations at the boundary. Respect existing domain, view and storage separation.
3. **Implement.** Make the smallest coherent root fix. Reuse owners and native primitives. Check new dependencies for maintenance, license, transitive cost and runtime support. Keep one source of truth. Handle cancellation, retries, late results and concurrent writes. Use transactions where needed. Release resources on failure and preserve error causes without exposing secrets.
4. **Verify.** Reproduce the failure and check an adjacent valid path, affected callers, types, integration and durable state after failure. Never weaken checks, swallow errors, bypass validation, fake behavior or special-case tests.
5. **Harden.** Add a regression test or stronger contract. Remove only related obsolete workarounds. For repeated misuse see [boundary examples](references/boundaries.md). Prove the local workflow before automating PRs or merges.

Report changed behavior, evidence and remaining decisions.

## Graphical UI changes only

**Custom by default. Intentional by design.** Match controls and states to the product wherever safe. Prefer CSS and native semantics. Preserve accessibility, keyboard, touch, performance and behavior. See [component checks](references/boundaries.md) for implementation details.

- **Real icons only.** Label icon-only controls. Use verified assets or original SVGs. Never substitute emoji, emoticons or decorative Unicode for icons. Keep requested emoji content, reactions and branding.
- **Center first, context always.** Consider centering new sections first. Choose alignment for balance, reading, hierarchy and interaction across widths. Preserve approved layouts unless asked to redesign.

## Shared limits

Stay in scope. Preserve features, tools and safety. Prefer local fixes. Get approval for deletion, paid services, publication, merging or deployment. Share at most two verification rounds unless the user specifies otherwise. Repeat only after changes. Report failures and gaps.

---
name: guiltyproof
description: Verification, test plans and high-risk state, sync, security or regression checks.
---

# GuiltyProof

Claims are not evidence.

Start with acceptance criteria, permissions, tools and budget. For plans only, distinguish proposals from observations.

1. Map actors, entry points, preconditions, actions and observable results. Identify invariants and eventual outcomes, especially around persistence, permissions and concurrency.
2. Choose the cheapest check that could disprove each claim. Inspect contracts, types and lint. Test isolated logic and real integration boundaries. Capture original defects as regression cases.
3. For state changes, trace events, guards and effects. Check valid, rejected and interrupted transitions, visible state and durable data. Use [generated sequences](references/sequences.md) only for remaining material risk.
4. Exercise the real entry point in isolation. For UI changes inspect rendering, console, network, persistence, recovery and re-entry with available browser tools. State the limits of mocks.
5. Group independent checks safely. Diagnose before retrying. After authorized repairs rerun affected paths and a nearby control. Never weaken assertions.

Report claim, check, outcome and gaps. Distinguish failed, blocked, skipped and passed checks. Never infer success from missing or unrelated evidence. Prove local checks before automating.

## Shared limits

Stay in scope. Preserve features, tools and safety. Prefer local fixes. Get approval for deletion, paid services, publication, merging or deployment. Share at most two verification rounds unless the user specifies otherwise. Repeat only after changes. Report failures and gaps.

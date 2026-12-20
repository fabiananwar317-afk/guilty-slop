---
name: guiltyreview
description: Independent review, security audit or regression investigation on request.
---

# GuiltyReview

Nothing passes without scrutiny.

Review only unless explicitly authorized to act. Preserve files and external systems.

## Reconstruct the change

Compare the task, base and actual changes. Identify callers, exclusions and prior issues. Verify comments and test names against behavior.

1. Trace normal, boundary and failure inputs through output and storage. Check defaults, compatibility and missing requirements.
2. Inspect authorization, validation, sensitive output, retries, partial writes, concurrency, rollback and error propagation.
3. Check module contracts, bypassable policy, cleanup, query counts, leaks and unbounded work.
4. Match assertions, fixtures and mocks to actual risks. Reuse evidence and focused checks.

## Report findings first

Rank by impact and reachability. Give file and line or symbol, trigger, demonstrated consequence and concrete repair or regression check. Merge symptoms sharing a cause. For ambiguous severity see [examples](references/findings.md).

Separate prior issues, open questions, unverified risks and authorized fixes. Never inflate preferences into defects or invent a quota. If no issues are supported, say so and name coverage gaps.

## Shared limits

Stay in scope. Preserve features, tools and safety. Prefer local fixes. Get approval for deletion, paid services, publication, merging or deployment. Share at most two verification rounds unless the user specifies otherwise. Repeat only after changes. Report failures and gaps.

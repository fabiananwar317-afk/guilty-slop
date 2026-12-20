---
name: guiltyperf
description: Profiling and measured optimization of latency, FPS, CPU, memory or bundles.
---

# GuiltyPerf

Every millisecond matters.

Profile the user-visible operation. Stop at diagnosis for profiling-only requests. Preserve behavior, visuals and accessibility unless a trade-off is approved.

## Establish the baseline

Define start, end, metric, workload, hardware, build and cache state. Separate cold and warm runs. Prefer existing traces and tools. Repeat representative samples under comparable conditions.

## Find the limiting resource

- Startup: isolate download, parsing, compilation, initialization and first interaction. Check compressed and executed size and trace costly imports.
- Network: inspect waterfalls, serial work, duplicate requests, caching, payloads, image sizes and font loading.
- Jank: trace CPU, script, style, layout, paint and compositing. Inspect frame intervals for stalls.
- Growth: repeat open and close cycles. Compare retained objects, allocations and GC pauses. Trace timers, listeners, observers, sockets and GPU cleanup.
- For unresolved scaling or device limits use [workload checks](references/workload.md).

## Change and compare

Eliminate measured waste at its source. Bound caches, define invalidation and check peak memory. Repeat the workload with correctness controls. Compare distributions and user-visible effects, including deferred costs.

Report conditions, units, baseline, results, trade-offs and gaps. Label unmeasured effects as hypotheses and explain how to test them.

## Shared limits

Stay in scope. Preserve features, tools and safety. Prefer local fixes. Get approval for deletion, paid services, publication, merging or deployment. Share at most two verification rounds unless the user specifies otherwise. Repeat only after changes. Report failures and gaps.

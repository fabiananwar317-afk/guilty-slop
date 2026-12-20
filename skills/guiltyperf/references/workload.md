# Isolate a slow frame

Replay one deterministic input sequence with fixed viewport, scene seed, build and simulation step. Mark input, update, draw submission and presentation separately. At 60 Hz a frame interval is about 16.7 ms, including browser work. Use the actual display rate when interpreting missed frames.

Vary one factor at a time within the same workload run.

| Probe | Evidence to look for | Next decision |
| --- | --- | --- |
| Double active objects | Update time roughly quadruples | Inspect pairwise work and spatial indexing |
| Hold objects fixed, increase pixel area | Draw cost rises while update time holds | Inspect overdraw and offscreen surfaces |
| Repeat scene entry and exit | Retained scene count grows | Inspect listener registrations and cleanup |
| Replay a burst of input | Allocations spike before long frames | Inspect transient arrays and event batching |

Treat these as diagnostic signals. Confirm causality in the relevant trace. For a fixed-step simulation, compare state at the same simulated time, including collisions and edge cases. Changing physics frequency or dropping objects can invalidate comparisons.

Use the slowest available target device for the final comparison when practical. Label throttled desktop results as simulated. Collect comparable sample counts and report visible stalls as well as typical frame time. If variation covers the difference, report an inconclusive result.

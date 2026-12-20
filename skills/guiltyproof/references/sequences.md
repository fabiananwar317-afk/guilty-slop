# Test paths that examples miss

For a checkout, map the feature “retry payment” to the confirm button, payment adapter and order store. A small state chart can expose a missing guard.

| From | Event | To | Observation |
| --- | --- | --- | --- |
| Ready | Confirm | Pending | One attempt key recorded |
| Pending | Confirm again | Pending | No second charge |
| Pending | Timeout | Unknown | Key retained |
| Unknown | Reconcile success | Paid | One receipt |
| Paid | Late failure | Paid | Receipt unchanged |

**Property-based testing.** Generate bounded event sequences against a local adapter. After every step, assert at most one charge per order and agreement between the receipt and durable state. For a UI, drive the actual controls and compare available actions with the model. Record the seed, shrink a failure by removing events, and keep the shortest reproducer.

**Focused fuzzing.** Target the changed parser or state boundary with malformed, missing, duplicated and near-limit values. Bound time, memory and input size. Use synthetic data and local fixtures. Check for crashes, unexpected writes and loss of valid state after rejection.

**Repeatable driver.** When a flow recurs, reuse the project's CLI or add a small authorized driver accepting a fixture and seed. Isolate state per run, return a failing exit status on a violated invariant and clean up its own fixtures. Keep reporting separate from assertions.

**Formal methods.** Consider TLA+ when competing writers, crashes or message ordering make exhaustive examples impractical. Specify safety and liveness separately and state fairness assumptions. Consider Lean for a precise mathematical property with stable definitions and a high cost of error. Explain the gap between a model and its implementation. Never install or require a prover by default.

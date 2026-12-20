# Calibrate severity to a reachable failure

| Priority | Typical impact | Evidence needed |
| --- | --- | --- |
| Critical | Unauthorized disclosure or irreversible corruption | Reachable path from an actor to protected data |
| High | Core workflow fails or writes the wrong result | Concrete input and affected callers |
| Medium | Recoverable error, degraded compatibility or resource growth | Trigger and user-visible cost |
| Low | Narrow edge case with limited impact | Specific contract and consequence |

Adjust priority for exposure, reversibility and mitigations. Confidence is separate. If a gateway might enforce a missing check, inspect the route registration before reporting a bypass.

A worked example for a hypothetical diff:

> **High** · `orders/save.js:47` · `saveOrder` clears the draft before awaiting the write. A rejected write returns the user to an empty editor, losing the unsaved order. Clear the draft only after commit. Inject a rejected write and assert the original fields survive retry.

The sequence of operations supports this finding even without a running application. Label it as static evidence. A preference for a different async syntax adds no evidence. When a location is unavailable, identify the narrowest known symbol and never invent a line number.

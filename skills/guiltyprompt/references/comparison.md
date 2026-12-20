# Compare meanings before returning a rewrite

Given this request:

> Please take a look at the retry issue. It may be in `src/send.ts`. Please retry only GET on 503, up to 2 retries, 250 ms apart. Never retry POST. Do not log the Authorization header. I want one unified diff only. Keep the error message `Retry limit reached` exactly as it is. Again, no POST retries.

A compact rewrite:

> Fix retries. Suspected file `src/send.ts`. Retry only GET on 503, at most 2 retries spaced 250 ms apart. Never retry POST or log the Authorization header. Preserve `Retry limit reached` exactly. Return only a unified diff.

Probe the rewrite with counterexamples. A GET returning 429 must stop. Two retries allow three total attempts. The file is a lead, not a mandatory edit. Adding a test report to the output violates the format. If the rewrite gives different answers, repair it.

For conflicting limits, preserve both with their scopes and flag the unresolved conflict if commentary is allowed. Do not invent a compromise. Preserve whitespace inside code blocks and command continuations. If no safe reduction remains, return the unchanged text.

# Edit against the reader's next action

## Recovery depends on state

“Something went wrong” leaves the reader guessing whether to retry. If a local draft survived a failed upload, write “Upload failed. Your draft is saved on this device.” Label the retry button “Retry upload”. If the server may have accepted payment, use “We couldn't confirm the payment. Check order history before paying again.” Confirm that order history is accessible before recommending it.

## Labels and procedures

A confirmation dialog for removing a member should identify the affected workspace and what happens to access. Use “Remove member” and “Cancel”. Reserve “Delete account” for an actual account deletion.

For an installation guide, tell the reader which directory to start in, show the exact command and give one observable success condition. Keep warnings beside the step that creates the risk. Do not silently convert a shell-specific example into a cross-platform claim.

## Comments carry constraints

A line such as `// Sort invoices` adds little above an obvious sort. A verified constraint such as `// The bank signs rows in invoice order, including duplicates.` explains why deduplication or reordering would break the export. Preserve the reason and check it against the contract. If an invariant can be tested, recommend a focused check within the scope of the assignment.

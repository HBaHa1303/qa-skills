# Data Setup & Reset Checklist

Skip when suitable data is ready and no reuse concern remains. Apply only the relevant checks; a reset can destroy the very history a check needs.

- **Reserve.** Which synthetic records are linked? Who else uses them and until when? Reserve a separate record for each destructive or one-use path, or agree an order that preserves the preconditions. If a shared record cannot be isolated, ask its owner for a replacement.
- **Bound the change.** Confirm the environment, permitted actor and steps, volume, expiry and side effects. Could a transition send a message or consume a limit? Establish a safe target or leave that path untouched. Use opaque aliases and only the permitted evidence needed to verify the state.
- **Plan recovery before setup.** Identify the permitted baseline, owner, time and separate authority for cleanup. Decide how to verify recovery across affected records. If resetting a label leaves history or external effects behind, agree on a disposable fixture or owner-assisted recovery instead. Pause if essential recovery is unresolved.
- **Verify at use.** After permitted preparation, check linkage, role, state, transition order and timestamps together. Recheck anything liable to expire or be consumed. If the outcome is uncertain, reconcile it with the owner before further changes.
- **Release safely.** Perform only authorized cleanup. Confirm actual final state before releasing the reservation. Flag consumed records, unresolved effects and next owner; do not promise a clean baseline without evidence.

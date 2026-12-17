# Automation Trade-off Examples

A tester reconciles invoices after each nightly import. Missing lines can leave suppliers unpaid. Which part is worth automating? Change one constraint at a time.

**Full candidate — line reconciliation.** Approved synthetic batches can be replayed in isolation. The tester has an independent manifest of expected line IDs and amounts, stable access to the final statement and a maintainer who can investigate differences. Automating the comparison on every import could reveal omissions that a total alone hides: one missing line and one duplicate can cancel out. Keep investigation of mismatches with a person. Revisit if the manifest starts coming from the same potentially faulty calculation.

**Partial — reconciliation plus explanations.** Now the task includes deciding whether exception notes explain what a supplier should do. Keep the comparison, surface affected lines and have the tester read the notes in context. Checking that a note exists misses misleading advice. If matching each exception back to its invoice requires lengthy manual tracing, reassess the value of this split.

**Defer — no reliable replay.** Suppose each import consumes its batch and the team cannot secure a fresh one. A recurring manual check with approved batches may still be valuable, but an unattended rerun could merely exercise duplicate rejection. Ask the data owner about isolated batches. If permitted completed statements can be matched to independent manifests instead, consider automating just that comparison; it would not exercise a new import.

**Keep manual — a rare exception.** A one-off supplier merger needs someone to interpret negotiated terms. The comparison rule will retire after this migration. Prefer a focused manual review over maintaining a special check; revisit if a stable rule recurs across suppliers.
